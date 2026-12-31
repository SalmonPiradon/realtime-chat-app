using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Dtos;
using Server.Models;

namespace Server.Hubs;

[Authorize]
public class ChatHub(AppDbContext db) : Hub
{
    private int CurrentUserId => int.Parse(Context.User!.FindFirstValue("userId")!);

    public async Task JoinRoom(int roomId)
    {
        var userId = CurrentUserId;
        var isMember = await db.RoomMembers.AnyAsync(m => m.RoomId == roomId && m.UserId == userId);
        if (!isMember) throw new HubException("You are not a member of this room.");

        await Groups.AddToGroupAsync(Context.ConnectionId, $"room-{roomId}");
    }

    public async Task LeaveRoom(int roomId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"room-{roomId}");
    }

    public async Task SendMessage(int roomId, string content)
    {
        var text = content.Trim();
        if (string.IsNullOrEmpty(text) || text.Length > 2000)
            throw new HubException("Message must be between 1 and 2000 characters.");

        var userId = CurrentUserId;
        var isMember = await db.RoomMembers.AnyAsync(m => m.RoomId == roomId && m.UserId == userId);
        if (!isMember) throw new HubException("You are not a member of this room.");

        var user = await db.Users.FindAsync(userId);
        if (user is null) throw new HubException("User not found.");

        var message = new Message
        {
            RoomId = roomId,
            UserId = userId,
            Content = text,
            SentAt = DateTime.UtcNow
        };
        db.Messages.Add(message);
        await db.SaveChangesAsync();

        var dto = new MessageDto(
            message.Id,
            message.RoomId,
            user.Id,
            user.Username,
            user.DisplayName,
            user.PhotoUrl,
            message.Content,
            message.SentAt);

        await Clients.Group($"room-{roomId}").SendAsync("ReceiveMessage", dto);
    }
}
