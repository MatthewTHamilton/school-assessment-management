namespace Sams.Api.Auth;

public class JwtSettings
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "sams-api";
    public string Audience { get; set; } = "sams-web";
    public string SigningKey { get; set; } = "DEV_ONLY_CHANGE_IN_PRODUCTION_32_CHARS_MIN";
    public int ExpiryMinutes { get; set; } = 480;
}