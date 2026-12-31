using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Services;
using Sams.Domain.Authorization;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/me/assignments")]
public class StudentAssignmentsController(StudentAssignmentService service) : ControllerBase
{
    [Authorize(Policy = AppPermissions.AssignmentsView)]
    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct) =>
        Ok(await service.ListForCurrentStudentAsync(ct));
}