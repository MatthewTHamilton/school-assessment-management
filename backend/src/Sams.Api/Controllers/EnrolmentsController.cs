using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Enrolments;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/school-classes/{classId:guid}")]
public class EnrolmentsController(EnrolmentService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.ClassesView)]
    [HttpGet("learners")]
    public async Task<IActionResult> ListLearners(Guid classId, CancellationToken ct) =>
        Ok(await service.ListClassLearnersAsync(classId, ct));

    [Authorize(Policy = AppPermissions.ClassesEdit)]
    [HttpPost("enrolments")]
    public async Task<IActionResult> Enrol(Guid classId, [FromBody] EnrolLearnerRequest request, CancellationToken ct)
    {
        await service.EnrolAsync(classId, request, ct);
        return NoContent();
    }

    [Authorize(Policy = AppPermissions.ClassesEdit)]
    [HttpDelete("enrolments/{learnerId:guid}")]
    public async Task<IActionResult> Remove(Guid classId, Guid learnerId, CancellationToken ct)
    {
        await service.RemoveAsync(classId, learnerId, ct);
        return NoContent();
    }
}