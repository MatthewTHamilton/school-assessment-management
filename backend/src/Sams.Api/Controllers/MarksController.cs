using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Marks;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/assessment-assignments/{assignmentId:guid}/marks")]
public class MarksController(MarkService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.MarksView)]
    [HttpGet]
    public async Task<IActionResult> GetMarkSheet(Guid assignmentId, CancellationToken ct) =>
        Ok(await service.GetMarkSheetAsync(assignmentId, ct));

    [Authorize(Policy = AppPermissions.MarksEdit)]
    [HttpPut]
    public async Task<IActionResult> Save(Guid assignmentId, [FromBody] SaveMarksRequest request, CancellationToken ct)
    {
        await service.SaveMarksAsync(assignmentId, request, ct);
        return NoContent();
    }
}