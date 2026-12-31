using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.SchoolClasses;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/school-classes")]
public class SchoolClassesController(SchoolClassService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.ClassesView)]
    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] int? academicYearId,
        [FromQuery] bool includeArchived = false,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        CancellationToken ct = default) =>
        Ok(await service.ListAsync(academicYearId, includeArchived, page, pageSize, ct));

    [Authorize(Policy = AppPermissions.ClassesView)]
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id, CancellationToken ct) =>
        Ok(await service.GetAsync(id, ct));

    [Authorize(Policy = AppPermissions.ClassesEdit)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSchoolClassRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [Authorize(Policy = AppPermissions.ClassesEdit)]
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateSchoolClassRequest request, CancellationToken ct) =>
        Ok(await service.UpdateAsync(id, request, ct));

    [Authorize(Policy = AppPermissions.ClassesEdit)]
    [HttpPost("{id:guid}/archive")]
    public async Task<IActionResult> Archive(Guid id, CancellationToken ct)
    {
        await service.ArchiveAsync(id, ct);
        return NoContent();
    }
}