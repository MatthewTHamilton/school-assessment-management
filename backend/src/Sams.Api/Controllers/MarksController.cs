using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Marks;
using Sams.Api.Services;

namespace Sams.Api.Controllers;

[ApiController]
[Route("api/v1/assessment-assignments/{assignmentId:guid}/marks")]
public class MarksController(MarkService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetMarkSheet(Guid assignmentId, CancellationToken ct) =>
        Ok(await service.GetMarkSheetAsync(assignmentId, ct));

    [HttpPut]
    public async Task<IActionResult> Save(Guid assignmentId, [FromBody] SaveMarksRequest request, CancellationToken ct)
    {
        await service.SaveMarksAsync(assignmentId, request, ct);
        return NoContent();
    }
}