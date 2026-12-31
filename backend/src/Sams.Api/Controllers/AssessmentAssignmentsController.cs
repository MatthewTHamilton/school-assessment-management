using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Assignments;
using Sams.Api.Services;

namespace Sams.Api.Controllers;

[ApiController]
[Route("api/v1")]
public class AssessmentAssignmentsController(AssignmentService service) : ControllerBase
{
    [HttpPost("assessment-assignments")]
    public async Task<IActionResult> CreateBulk(
        [FromBody] CreateAssessmentAssignmentsRequest request,
        CancellationToken ct) =>
        Ok(await service.CreateBulkAsync(request, ct));

    [HttpGet("school-classes/{classId:guid}/assessment-assignments")]
    public async Task<IActionResult> ListForClass(Guid classId, CancellationToken ct) =>
        Ok(await service.ListForClassAsync(classId, ct));

    [HttpGet("assessment-assignments/{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct) =>
        Ok(await service.GetAsync(id, ct));

    [HttpPatch("assessment-assignments/{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAssessmentAssignmentRequest request, CancellationToken ct) =>
        Ok(await service.UpdateAsync(id, request, ct));
}