namespace Server.Dtos;

public record MessageDto(
    int Id,
    int RoomId,
    int UserId,
    string Username,
    string DisplayName,
    string? PhotoUrl,
    string Content,
    DateTime SentAt);