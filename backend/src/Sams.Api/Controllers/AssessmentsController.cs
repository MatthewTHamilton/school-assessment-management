using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Assessments;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/assessments")]
public class AssessmentsController(AssessmentService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.AssessmentsView)]
    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] int? subjectId,
        [FromQuery] int? gradeId,
        [FromQuery] int? assessmentTypeId,
        [FromQuery] string? q,
        [FromQuery] bool includeArchived = false,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        CancellationToken ct = default) =>
        Ok(await service.ListAsync(subjectId, gradeId, assessmentTypeId, q, includeArchived, page, pageSize, ct));

    [Authorize(Policy = AppPermissions.AssessmentsView)]
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct) =>
        Ok(await service.GetAsync(id, ct));

    [Authorize(Policy = AppPermissions.AssessmentsEdit)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssessmentRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [Authorize(Policy = AppPermissions.AssessmentsEdit)]
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAssessmentRequest request, CancellationToken ct) =>
        Ok(await service.UpdateAsync(id, request, ct));

    [Authorize(Policy = AppPermissions.AssessmentsEdit)]
    [HttpPost("{id:guid}/duplicate")]
    public async Task<IActionResult> Duplicate(Guid id, CancellationToken ct)
    {
        var copy = await service.DuplicateAsync(id, ct);
        return CreatedAtAction(nameof(Get), new { id = copy.Id }, copy);
    }

    [Authorize(Policy = AppPermissions.AssessmentsEdit)]
    [HttpPost("{id:guid}/archive")]
    public async Task<IActionResult> Archive(Guid id, CancellationToken ct)
    {
        await service.ArchiveAsync(id, ct);
        return NoContent();
    }
}