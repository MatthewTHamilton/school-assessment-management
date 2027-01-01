using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Submissions;
using Sams.Domain.Entities;
using Sams.Domain.Enums;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class SubmissionService(SamsDbContext db, ICurrentUser currentUser)
{
    public async Task<StudentSubmissionDto?> GetMySubmissionAsync(Guid assignmentId, CancellationToken ct = default)
    {
        var (assignment, learnerId) = await RequireStudentAssignmentContextAsync(assignmentId, ct);

        var submission = await db.AssessmentSubmissions.AsNoTracking()
            .Include(s => s.Answers)
            .FirstOrDefaultAsync(s => s.AssessmentAssignmentId == assignmentId && s.LearnerId == learnerId, ct);

        if (submission is null)
        {
            return null;
        }

        return MapSubmission(submission);
    }

    public async Task<StudentSubmissionDto> SaveMySubmissionAsync(
        Guid assignmentId,
        SaveStudentSubmissionRequest request,
        CancellationToken ct = default)
    {
        var (assignment, learnerId) = await RequireStudentAssignmentContextAsync(assignmentId, ct);

        if (assignment.Status != AssignmentStatus.Open)
        {
            throw new ApiException(
                assignment.Status == AssignmentStatus.Closed
                    ? "This assessment is closed. You cannot change your answers."
                    : "This assessment is not open for responses yet.",
                statusCode: 403);
        }

        if (request.Status is not SubmissionStatus.Draft and not SubmissionStatus.Submitted)
        {
            throw new ApiException("Invalid submission status.");
        }

        var questions = await LoadAssignmentQuestionsAsync(assignment.AssessmentId, ct);
        var questionMap = questions.ToDictionary(q => q.Id);

        ValidateAnswers(request, questionMap);

        var submission = await db.AssessmentSubmissions
            .Include(s => s.Answers)
            .FirstOrDefaultAsync(s => s.AssessmentAssignmentId == assignmentId && s.LearnerId == learnerId, ct);

        if (submission?.Status == SubmissionStatus.Submitted)
        {
            throw new ApiException(
                "Your answers are already submitted. Contact your teacher if you need to make changes.",
                statusCode: 403);
        }

        var now = DateTime.UtcNow;

        if (submission is null)
        {
            submission = new AssessmentSubmission
            {
                Id = Guid.NewGuid(),
                AssessmentAssignmentId = assignmentId,
                LearnerId = learnerId,
                Status = request.Status,
                UpdatedAtUtc = now,
                SubmittedAtUtc = request.Status == SubmissionStatus.Submitted ? now : null,
            };
            db.AssessmentSubmissions.Add(submission);
        }
        else
        {
            submission.Status = request.Status;
            submission.UpdatedAtUtc = now;
            if (request.Status == SubmissionStatus.Submitted)
            {
                submission.SubmittedAtUtc = now;
            }
        }

        var existingByQuestion = submission.Answers.ToDictionary(a => a.QuestionId);

        foreach (var item in request.Answers)
        {
            if (!questionMap.ContainsKey(item.QuestionId))
            {
                throw new ApiException($"Question {item.QuestionId} is not part of this assessment.");
            }

            if (!existingByQuestion.TryGetValue(item.QuestionId, out var answer))
            {
                answer = new AssessmentAnswer
                {
                    Id = Guid.NewGuid(),
                    SubmissionId = submission.Id,
                    QuestionId = item.QuestionId,
                };
                submission.Answers.Add(answer);
                db.AssessmentAnswers.Add(answer);
            }

            answer.TextValue = NormalizeText(item.TextValue);
            answer.NumericValue = item.NumericValue;
            answer.BooleanValue = item.BooleanValue;
            answer.SelectedOptionId = item.SelectedOptionId;
            answer.UpdatedAtUtc = now;
        }

        if (request.Status == SubmissionStatus.Submitted)
        {
            EnsureRequiredQuestionsAnswered(questions, submission);
        }

        await db.SaveChangesAsync(ct);

        return MapSubmission(submission);
    }

    private async Task<(AssessmentAssignment Assignment, Guid LearnerId)> RequireStudentAssignmentContextAsync(
        Guid assignmentId,
        CancellationToken ct)
    {
        if (currentUser.Role != UserRole.Student)
        {
            throw new ApiException("Only students can access personal submissions.", statusCode: 403);
        }

        var learnerId = currentUser.LearnerId
            ?? throw new ApiException("Student account is not linked to a learner.", statusCode: 403);

        var assignment = await db.AssessmentAssignments.AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == assignmentId, ct)
            ?? throw new NotFoundException("Assessment assignment not found.");

        var enrolled = await ActiveEnrolmentQueries.LearnersInClass(db, assignment.SchoolClassId)
            .AnyAsync(l => l.Id == learnerId, ct);

        if (!enrolled)
        {
            throw new NotFoundException("Assessment assignment not found.");
        }

        return (assignment, learnerId);
    }

    private async Task<List<AssessmentQuestion>> LoadAssignmentQuestionsAsync(Guid assessmentId, CancellationToken ct) =>
        await db.AssessmentQuestions.AsNoTracking()
            .Where(q => db.AssessmentSections.Any(s => s.Id == q.SectionId && s.AssessmentId == assessmentId))
            .Include(q => q.Options)
            .OrderBy(q => q.SortOrder)
            .ToListAsync(ct);

    private static void ValidateAnswers(
        SaveStudentSubmissionRequest request,
        IReadOnlyDictionary<Guid, AssessmentQuestion> questionMap)
    {
        var seen = new HashSet<Guid>();

        foreach (var item in request.Answers)
        {
            if (!seen.Add(item.QuestionId))
            {
                throw new ApiException($"Duplicate answer for question {item.QuestionId}.");
            }

            if (!questionMap.TryGetValue(item.QuestionId, out var question))
            {
                continue;
            }

            var hasValue = HasAnswerValue(item, question.AnswerType);
            if (!hasValue)
            {
                continue;
            }

            switch (question.AnswerType)
            {
                case QuestionAnswerType.ShortText:
                case QuestionAnswerType.LongText:
                case QuestionAnswerType.FileUpload:
                    if (string.IsNullOrWhiteSpace(item.TextValue))
                    {
                        throw new ApiException($"Question \"{TrimPrompt(question.Prompt)}\" requires text.");
                    }

                    break;
                case QuestionAnswerType.Numeric:
                    if (item.NumericValue is null)
                    {
                        throw new ApiException($"Question \"{TrimPrompt(question.Prompt)}\" requires a number.");
                    }

                    break;
                case QuestionAnswerType.TrueFalse:
                    if (item.BooleanValue is null)
                    {
                        throw new ApiException($"Question \"{TrimPrompt(question.Prompt)}\" requires true or false.");
                    }

                    break;
                case QuestionAnswerType.MultipleChoice:
                    if (item.SelectedOptionId is null)
                    {
                        throw new ApiException($"Question \"{TrimPrompt(question.Prompt)}\" requires a choice.");
                    }

                    var validOption = question.Options.Any(o => o.Id == item.SelectedOptionId);
                    if (!validOption)
                    {
                        throw new ApiException($"Selected option is not valid for question \"{TrimPrompt(question.Prompt)}\".");
                    }

                    break;
            }
        }
    }

    private static void EnsureRequiredQuestionsAnswered(
        IReadOnlyList<AssessmentQuestion> questions,
        AssessmentSubmission submission)
    {
        var answeredIds = submission.Answers
            .Where(a => HasStoredValue(a, questions.FirstOrDefault(q => q.Id == a.QuestionId)?.AnswerType))
            .Select(a => a.QuestionId)
            .ToHashSet();

        foreach (var question in questions.Where(q => q.IsRequired))
        {
            if (!answeredIds.Contains(question.Id))
            {
                throw new ApiException($"Required question \"{TrimPrompt(question.Prompt)}\" is not answered.");
            }
        }
    }

    private static bool HasAnswerValue(SaveSubmissionAnswerItem item, QuestionAnswerType type) => type switch
    {
        QuestionAnswerType.Numeric => item.NumericValue is not null,
        QuestionAnswerType.TrueFalse => item.BooleanValue is not null,
        QuestionAnswerType.MultipleChoice => item.SelectedOptionId is not null,
        _ => !string.IsNullOrWhiteSpace(item.TextValue),
    };

    private static bool HasStoredValue(AssessmentAnswer answer, QuestionAnswerType? type) => type switch
    {
        QuestionAnswerType.Numeric => answer.NumericValue is not null,
        QuestionAnswerType.TrueFalse => answer.BooleanValue is not null,
        QuestionAnswerType.MultipleChoice => answer.SelectedOptionId is not null,
        _ => !string.IsNullOrWhiteSpace(answer.TextValue),
    };

    private static string? NormalizeText(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        return value.Trim();
    }

    private static string TrimPrompt(string prompt) =>
        prompt.Length <= 60 ? prompt : $"{prompt[..57]}…";

    private static StudentSubmissionDto MapSubmission(AssessmentSubmission submission) =>
        new(
            submission.Id,
            submission.Status,
            submission.UpdatedAtUtc,
            submission.SubmittedAtUtc,
            submission.Answers
                .OrderBy(a => a.QuestionId)
                .Select(a => new SubmissionAnswerDto(
                    a.QuestionId,
                    a.TextValue,
                    a.NumericValue,
                    a.BooleanValue,
                    a.SelectedOptionId))
                .ToList());
}