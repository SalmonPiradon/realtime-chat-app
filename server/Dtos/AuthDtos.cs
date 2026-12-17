using System.ComponentModel.DataAnnotations;

namespace Server.Dtos;

public record RegisterDto(
    [Required, MinLength(3), MaxLength(20)] string Username,
    [Required, MaxLength(30)] string DisplayName,
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password);

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record AuthResponseDto(string Token, UserDto User);