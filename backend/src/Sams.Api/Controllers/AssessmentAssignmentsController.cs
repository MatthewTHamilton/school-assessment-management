using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Assignments;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class AssessmentAssignmentsController(AssignmentService service, AssessmentService assessments) : ControllerBase
{
    [Authorize(Policy = AppPermissions.AssignmentsEdit)]
    [HttpPost("assessment-assignments")]
    public async Task<IActionResult> CreateBulk(
        [FromBody] CreateAssessmentAssignmentsRequest request,
        CancellationToken ct) =>
        Ok(await service.CreateBulkAsync(request, ct));

    [Authorize(Policy = AppPermissions.AssignmentsView)]
    [HttpGet("school-classes/{classId:guid}/assessment-assignments")]
    public async Task<IActionResult> ListForClass(Guid classId, CancellationToken ct) =>
        Ok(await service.ListForClassAsync(classId, ct));

    [Authorize(Policy = AppPermissions.AssignmentsView)]
    [HttpGet("assessment-assignments/{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct) =>
        Ok(await service.GetAsync(id, ct));

    [Authorize(Policy = AppPermissions.AssignmentsView)]
    [HttpGet("assessment-assignments/{id:guid}/assessment")]
    public async Task<IActionResult> GetParticipantAssessment(Guid id, CancellationToken ct) =>
        Ok(await assessments.GetForAssignmentParticipantAsync(id, ct));

    [Authorize(Policy = AppPermissions.AssignmentsEdit)]
    [HttpPatch("assessment-assignments/{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAssessmentAssignmentRequest request, CancellationToken ct) =>
        Ok(await service.UpdateAsync(id, request, ct));
}