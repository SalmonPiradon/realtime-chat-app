using System.ComponentModel.DataAnnotations;

namespace Server.Dtos;

public record CreateRoomDto(
    [Required, MinLength(2), MaxLength(50)] string Name);

public record RoomDto(
    int Id,
    string Name,
    int MemberCount,
    bool IsJoined,
    DateTime CreatedAt,
    int CreatedById);

public record RoomMemberDto(
    int Id,
    string Username,
    string DisplayName,
    string? PhotoUrl);