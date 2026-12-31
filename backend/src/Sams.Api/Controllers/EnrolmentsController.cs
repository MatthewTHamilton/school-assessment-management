using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Enrolments;
using Sams.Api.Services;

namespace Sams.Api.Controllers;

[ApiController]
[Route("api/v1/school-classes/{classId:guid}")]
public class EnrolmentsController(EnrolmentService service) : ControllerBase
{
    [HttpGet("learners")]
    public async Task<IActionResult> ListLearners(Guid classId, CancellationToken ct) =>
        Ok(await service.ListClassLearnersAsync(classId, ct));

    [HttpPost("enrolments")]
    public async Task<IActionResult> Enrol(Guid classId, [FromBody] EnrolLearnerRequest request, CancellationToken ct)
    {
        await service.EnrolAsync(classId, request, ct);
        return NoContent();
    }

    [HttpDelete("enrolments/{learnerId:guid}")]
    public async Task<IActionResult> Remove(Guid classId, Guid learnerId, CancellationToken ct)
    {
        await service.RemoveAsync(classId, learnerId, ct);
        return NoContent();
    }
}