using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sams.Api.Services;

namespace Sams.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class ReferenceController(ReferenceDataService reference) : ControllerBase
{
    [HttpGet("academic-years")]
    public async Task<IActionResult> GetAcademicYears(CancellationToken ct) =>
        Ok(await reference.GetAcademicYearsAsync(ct));

    [HttpGet("grades")]
    public async Task<IActionResult> GetGrades(CancellationToken ct) =>
        Ok(await reference.GetGradesAsync(ct));

    [HttpGet("subjects")]
    public async Task<IActionResult> GetSubjects(CancellationToken ct) =>
        Ok(await reference.GetSubjectsAsync(ct));

    [HttpGet("assessment-types")]
    public async Task<IActionResult> GetAssessmentTypes(CancellationToken ct) =>
        Ok(await reference.GetAssessmentTypesAsync(ct));
}