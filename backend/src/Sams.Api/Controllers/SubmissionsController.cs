using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Submissions;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/assessment-assignments/{assignmentId:guid}/my-submission")]
public class SubmissionsController(SubmissionService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.AssignmentsView)]
    [HttpGet]
    public async Task<IActionResult> GetMySubmission(Guid assignmentId, CancellationToken ct)
    {
        var submission = await service.GetMySubmissionAsync(assignmentId, ct);
        return submission is null ? NoContent() : Ok(submission);
    }

    [Authorize(Policy = AppPermissions.SubmissionsEdit)]
    [HttpPut]
    public async Task<IActionResult> SaveMySubmission(
        Guid assignmentId,
        [FromBody] SaveStudentSubmissionRequest request,
        CancellationToken ct) =>
        Ok(await service.SaveMySubmissionAsync(assignmentId, request, ct));
}