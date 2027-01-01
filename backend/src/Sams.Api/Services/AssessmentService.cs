using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Assessments;
using Sams.Api.Models.Common;
using Sams.Domain.Authorization;
using Sams.Domain.Entities;
using Sams.Domain.Enums;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class AssessmentService(SamsDbContext db, SchoolClassAccess classAccess, ICurrentUser currentUser)
{
    public async Task<PagedResult<AssessmentSummaryDto>> ListAsync(
        int? subjectId,
        int? gradeId,
        int? assessmentTypeId,
        string? search,
        bool includeArchived,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = db.Assessments.AsNoTracking()
            .Include(a => a.Subject)
            .Include(a => a.Grade)
            .Include(a => a.AssessmentType)
            .AsQueryable();

        if (!includeArchived)
        {
            query = query.Where(a => !a.IsArchived);
        }

        if (subjectId is int sid)
        {
            query = query.Where(a => a.SubjectId == sid);
        }

        if (gradeId is int gid)
        {
            query = query.Where(a => a.GradeId == gid);
        }

        if (assessmentTypeId is int tid)
        {
            query = query.Where(a => a.AssessmentTypeId == tid);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(a => a.Name.ToLower().Contains(term));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(a => a.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new AssessmentSummaryDto(
                a.Id,
                a.Name,
                a.Subject.Name,
                a.Grade.DisplayName,
                a.AssessmentType.Name,
                a.MaxMarks,
                a.IsArchived))
            .ToListAsync(ct);

        return new PagedResult<AssessmentSummaryDto>(items, total);
    }

    public async Task<AssessmentDetailDto> GetAsync(Guid id, CancellationToken ct = default)
    {
        var assessment = await LoadAssessmentWithStructureAsync(id, ct);
        var structureLocked = await IsStructureLockedAsync(id, ct);
        return MapDetail(assessment, structureLocked, includeAnswerKeys: true);
    }

    public async Task<AssessmentDetailDto> GetForAssignmentParticipantAsync(
        Guid assignmentId,
        CancellationToken ct = default)
    {
        var assignment = await db.AssessmentAssignments.AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == assignmentId, ct)
            ?? throw new NotFoundException("Assessment assignment not found.");

        await classAccess.RequireAsync(assignment.SchoolClassId, ct: ct);

        var assessment = await LoadAssessmentWithStructureAsync(assignment.AssessmentId, ct);
        var structureLocked = await IsStructureLockedAsync(assignment.AssessmentId, ct);
        var includeAnswerKeys = currentUser.HasPermission(AppPermissions.AssessmentsView);
        return MapDetail(assessment, structureLocked, includeAnswerKeys);
    }

    private async Task<Assessment> LoadAssessmentWithStructureAsync(Guid id, CancellationToken ct) =>
        await db.Assessments.AsNoTracking()
            .Include(a => a.Subject)
            .Include(a => a.Grade)
            .Include(a => a.AssessmentType)
            .Include(a => a.Sections.OrderBy(s => s.SortOrder))
            .ThenInclude(s => s.Questions.OrderBy(q => q.SortOrder))
            .ThenInclude(q => q.Options.OrderBy(o => o.SortOrder))
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

    public async Task<AssessmentDetailDto> CreateAsync(CreateAssessmentRequest request, CancellationToken ct = default)
    {
        await ValidateForeignKeysAsync(request.SubjectId, request.GradeId, request.AssessmentTypeId, ct);

        var maxMarks = ResolveMaxMarks(request.MaxMarks, request.Sections);
        ValidateMaxMarks(maxMarks);
        if (request.Sections is { Count: > 0 })
        {
            ValidateStructure(request.Sections);
        }

        var entity = new Assessment
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            SubjectId = request.SubjectId,
            GradeId = request.GradeId,
            AssessmentTypeId = request.AssessmentTypeId,
            MaxMarks = maxMarks,
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
        };

        db.Assessments.Add(entity);

        if (request.Sections is { Count: > 0 })
        {
            AddStructureGraph(entity.Id, request.Sections);
        }

        await db.SaveChangesAsync(ct);
        return await GetAsync(entity.Id, ct);
    }

    public async Task<AssessmentDetailDto> UpdateAsync(Guid id, UpdateAssessmentRequest request, CancellationToken ct = default)
    {
        await ValidateForeignKeysAsync(request.SubjectId, request.GradeId, request.AssessmentTypeId, ct);

        var entity = await db.Assessments.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        var structureLocked = await IsStructureLockedAsync(id, ct);

        var maxMarks = ResolveMaxMarks(request.MaxMarks, request.Sections);
        ValidateMaxMarks(maxMarks);

        if (structureLocked)
        {
            if (request.Sections is not null
                || entity.GradeId != request.GradeId
                || entity.SubjectId != request.SubjectId
                || entity.AssessmentTypeId != request.AssessmentTypeId
                || entity.MaxMarks != maxMarks)
            {
                throw new ApiException(
                    "Only the name and description can be changed after marks have been recorded or students have submitted answers.");
            }

            entity.Name = request.Name.Trim();
            entity.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        }
        else
        {
            entity.Name = request.Name.Trim();
            entity.SubjectId = request.SubjectId;
            entity.GradeId = request.GradeId;
            entity.AssessmentTypeId = request.AssessmentTypeId;
            entity.MaxMarks = maxMarks;
            entity.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();

            if (request.Sections is not null)
            {
                await ReplaceStructureAsync(id, request.Sections, ct);
            }
        }

        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task<AssessmentDetailDto> DuplicateAsync(Guid id, CancellationToken ct = default)
    {
        var source = await db.Assessments.AsNoTracking()
            .Include(a => a.Sections.OrderBy(s => s.SortOrder))
            .ThenInclude(s => s.Questions.OrderBy(q => q.SortOrder))
            .ThenInclude(q => q.Options.OrderBy(o => o.SortOrder))
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        var copy = new Assessment
        {
            Id = Guid.NewGuid(),
            Name = $"{source.Name} (Copy)",
            SubjectId = source.SubjectId,
            GradeId = source.GradeId,
            AssessmentTypeId = source.AssessmentTypeId,
            MaxMarks = source.MaxMarks,
            Description = source.Description,
            SourceAssessmentId = source.Id,
        };

        db.Assessments.Add(copy);

        foreach (var section in source.Sections.OrderBy(s => s.SortOrder))
        {
            var sectionCopy = new AssessmentSection
            {
                Id = Guid.NewGuid(),
                AssessmentId = copy.Id,
                Title = section.Title,
                Instructions = section.Instructions,
                SortOrder = section.SortOrder,
            };
            db.AssessmentSections.Add(sectionCopy);

            foreach (var question in section.Questions.OrderBy(q => q.SortOrder))
            {
                var questionCopy = new AssessmentQuestion
                {
                    Id = Guid.NewGuid(),
                    SectionId = sectionCopy.Id,
                    Prompt = question.Prompt,
                    AnswerType = question.AnswerType,
                    MaxMarks = question.MaxMarks,
                    IsRequired = question.IsRequired,
                    SortOrder = question.SortOrder,
                    ModelAnswer = question.ModelAnswer,
                };
                db.AssessmentQuestions.Add(questionCopy);

                foreach (var option in question.Options.OrderBy(o => o.SortOrder))
                {
                    db.AssessmentQuestionOptions.Add(new AssessmentQuestionOption
                    {
                        Id = Guid.NewGuid(),
                        QuestionId = questionCopy.Id,
                        Label = option.Label,
                        SortOrder = option.SortOrder,
                        IsCorrect = option.IsCorrect,
                    });
                }
            }
        }

        await db.SaveChangesAsync(ct);
        return await GetAsync(copy.Id, ct);
    }

    public async Task ArchiveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Assessments.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        entity.IsArchived = true;
        await db.SaveChangesAsync(ct);
    }

    private static AssessmentDetailDto MapDetail(Assessment a, bool structureLocked, bool includeAnswerKeys) =>
        new(
            a.Id,
            a.Name,
            a.SubjectId,
            a.Subject.Name,
            a.GradeId,
            a.Grade.DisplayName,
            a.AssessmentTypeId,
            a.AssessmentType.Name,
            a.MaxMarks,
            a.Description,
            a.IsArchived,
            a.SourceAssessmentId,
            structureLocked,
            a.Sections
                .OrderBy(s => s.SortOrder)
                .Select(s => new AssessmentSectionDto(
                    s.Id,
                    s.Title,
                    s.Instructions,
                    s.SortOrder,
                    s.Questions
                        .OrderBy(q => q.SortOrder)
                        .Select(q => new AssessmentQuestionDto(
                            q.Id,
                            q.Prompt,
                            q.AnswerType,
                            q.MaxMarks,
                            q.IsRequired,
                            q.SortOrder,
                            includeAnswerKeys ? q.ModelAnswer : null,
                            q.Options
                                .OrderBy(o => o.SortOrder)
                                .Select(o => new AssessmentQuestionOptionDto(
                                    o.Id,
                                    o.Label,
                                    o.SortOrder,
                                    includeAnswerKeys ? o.IsCorrect : null))
                                .ToList()))
                        .ToList()))
                .ToList());

    private static decimal ResolveMaxMarks(decimal? requestedMax, IReadOnlyList<AssessmentSectionDto>? sections)
    {
        if (sections is { Count: > 0 })
        {
            var fromQuestions = sections
                .SelectMany(s => s.Questions)
                .Sum(q => q.MaxMarks);
            if (fromQuestions > 0)
            {
                return fromQuestions;
            }
        }

        return requestedMax ?? 1;
    }

    private static void ValidateStructure(IReadOnlyList<AssessmentSectionDto> sections)
    {
        for (var si = 0; si < sections.Count; si++)
        {
            var section = sections[si];
            if (string.IsNullOrWhiteSpace(section.Title))
            {
                throw new ApiException($"Section {si + 1} requires a title.");
            }

            for (var qi = 0; qi < section.Questions.Count; qi++)
            {
                var question = section.Questions[qi];
                if (string.IsNullOrWhiteSpace(question.Prompt))
                {
                    throw new ApiException($"Section \"{section.Title.Trim()}\" question {qi + 1} requires a prompt.");
                }

                if (question.MaxMarks <= 0)
                {
                    throw new ApiException($"Question \"{question.Prompt.Trim()}\" must have max marks greater than zero.");
                }

                if (question.AnswerType == QuestionAnswerType.MultipleChoice)
                {
                    var labels = question.Options
                        .Select(o => o.Label?.Trim())
                        .Where(l => !string.IsNullOrWhiteSpace(l))
                        .ToList();
                    if (labels.Count < 2)
                    {
                        throw new ApiException(
                            $"Multiple-choice question \"{question.Prompt.Trim()}\" needs at least two options.");
                    }
                }
            }
        }
    }

    private void AddStructureGraph(Guid assessmentId, IReadOnlyList<AssessmentSectionDto> sections)
    {
        for (var si = 0; si < sections.Count; si++)
        {
            var sectionDto = sections[si];
            var sectionId = Guid.NewGuid();
            db.AssessmentSections.Add(new AssessmentSection
            {
                Id = sectionId,
                AssessmentId = assessmentId,
                Title = sectionDto.Title.Trim(),
                Instructions = string.IsNullOrWhiteSpace(sectionDto.Instructions)
                    ? null
                    : sectionDto.Instructions.Trim(),
                SortOrder = si,
            });

            for (var qi = 0; qi < sectionDto.Questions.Count; qi++)
            {
                var questionDto = sectionDto.Questions[qi];
                var questionId = Guid.NewGuid();
                db.AssessmentQuestions.Add(new AssessmentQuestion
                {
                    Id = questionId,
                    SectionId = sectionId,
                    Prompt = questionDto.Prompt.Trim(),
                    AnswerType = questionDto.AnswerType,
                    MaxMarks = questionDto.MaxMarks,
                    IsRequired = questionDto.IsRequired,
                    SortOrder = qi,
                    ModelAnswer = NormalizeModelAnswer(questionDto.ModelAnswer),
                });

                if (questionDto.AnswerType != QuestionAnswerType.MultipleChoice)
                {
                    continue;
                }

                var optionIndex = 0;
                foreach (var optionDto in questionDto.Options)
                {
                    if (string.IsNullOrWhiteSpace(optionDto.Label))
                    {
                        continue;
                    }

                    db.AssessmentQuestionOptions.Add(new AssessmentQuestionOption
                    {
                        Id = Guid.NewGuid(),
                        QuestionId = questionId,
                        Label = optionDto.Label.Trim(),
                        SortOrder = optionIndex++,
                        IsCorrect = optionDto.IsCorrect == true,
                    });
                }
            }
        }
    }

    private async Task ReplaceStructureAsync(Guid assessmentId, IReadOnlyList<AssessmentSectionDto> sections, CancellationToken ct)
    {
        ValidateStructure(sections);
        await PrepareStructureReplacementAsync(assessmentId, ct);
        await db.AssessmentSections.Where(s => s.AssessmentId == assessmentId).ExecuteDeleteAsync(ct);
        DetachTrackedStructure();

        if (sections.Count > 0)
        {
            AddStructureGraph(assessmentId, sections);
        }
    }

    private void DetachTrackedStructure()
    {
        foreach (var entry in db.ChangeTracker.Entries().ToList())
        {
            if (entry.Entity is AssessmentSection or AssessmentQuestion or AssessmentQuestionOption)
            {
                entry.State = EntityState.Detached;
            }
        }
    }

    private static string? NormalizeModelAnswer(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private async Task<bool> IsStructureLockedAsync(Guid assessmentId, CancellationToken ct)
    {
        if (await db.Marks.AnyAsync(m => m.AssessmentAssignment.AssessmentId == assessmentId, ct))
        {
            return true;
        }

        return await db.AssessmentSubmissions.AnyAsync(
            s => s.AssessmentAssignment.AssessmentId == assessmentId && s.Status == SubmissionStatus.Submitted,
            ct);
    }

    private async Task PrepareStructureReplacementAsync(Guid assessmentId, CancellationToken ct)
    {
        if (await db.Marks.AnyAsync(m => m.AssessmentAssignment.AssessmentId == assessmentId, ct))
        {
            throw new ApiException("Assessment structure cannot be changed after marks have been recorded.");
        }

        if (await db.AssessmentSubmissions.AnyAsync(
                s => s.AssessmentAssignment.AssessmentId == assessmentId && s.Status == SubmissionStatus.Submitted,
                ct))
        {
            throw new ApiException("Assessment structure cannot be changed after students have submitted answers.");
        }

        await db.AssessmentSubmissions
            .Where(s => s.AssessmentAssignment.AssessmentId == assessmentId && s.Status == SubmissionStatus.Draft)
            .ExecuteDeleteAsync(ct);

        var questionIds = await db.AssessmentQuestions
            .Where(q => db.AssessmentSections.Any(s => s.Id == q.SectionId && s.AssessmentId == assessmentId))
            .Select(q => q.Id)
            .ToListAsync(ct);

        if (questionIds.Count == 0)
        {
            return;
        }

        await db.AssessmentAnswers
            .Where(a => questionIds.Contains(a.QuestionId))
            .ExecuteDeleteAsync(ct);
    }

    private static void ValidateMaxMarks(decimal maxMarks)
    {
        if (maxMarks <= 0)
        {
            throw new ApiException("Max marks must be greater than zero.", errors: new Dictionary<string, string[]>
            {
                ["maxMarks"] = ["Max marks must be greater than zero."],
            });
        }
    }

    private async Task ValidateForeignKeysAsync(int subjectId, int gradeId, int assessmentTypeId, CancellationToken ct)
    {
        if (!await db.Subjects.AnyAsync(s => s.Id == subjectId, ct))
        {
            throw new ApiException("Invalid subject.");
        }

        if (!await db.Grades.AnyAsync(g => g.Id == gradeId, ct))
        {
            throw new ApiException("Invalid grade.");
        }

        if (!await db.AssessmentTypes.AnyAsync(t => t.Id == assessmentTypeId, ct))
        {
            throw new ApiException("Invalid assessment type.");
        }
    }
}