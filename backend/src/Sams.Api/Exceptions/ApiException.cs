using Microsoft.AspNetCore.Http;

namespace Sams.Api.Exceptions;

public class ApiException(string message, int statusCode = 400, IDictionary<string, string[]>? errors = null)
    : Exception(message)
{
    public int StatusCode { get; } = statusCode;
    public IDictionary<string, string[]>? Errors { get; } = errors;
}

public class NotFoundException(string message) : ApiException(message, StatusCodes.Status404NotFound);

public class ConflictException(string message) : ApiException(message, StatusCodes.Status409Conflict);