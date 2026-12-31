using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Models.Auth;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/users")]
public class UsersController(UserAdminService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.UsersView)]
    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct) =>
        Ok(await service.ListAsync(ct));

    [Authorize(Policy = AppPermissions.UsersEdit)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(List), created);
    }

    [Authorize(Policy = AppPermissions.UsersDelete)]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(id, ct);
        return NoContent();
    }
}