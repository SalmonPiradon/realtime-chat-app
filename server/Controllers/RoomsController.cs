using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Server.Data;
using Server.Dtos;
using Server.Models;

namespace Server.Controllers;

[ApiController]
[Authorize]
[Route("api/rooms")]
public class RoomsController(AppDbContext db) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirstValue("userId")!);

    [HttpGet]
    public async Task<ActionResult<List<RoomDto>>> GetRooms()
    {
        var userId = CurrentUserId;
        var rooms = await db.Rooms
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new RoomDto(
                r.Id,
                r.Name,
                r.Members.Count,
                r.Members.Any(m => m.UserId == userId),
                r.CreatedAt,
                r.CreatedById))
            .ToListAsync();

        return rooms;
    }

    [HttpPost]
    public async Task<ActionResult<RoomDto>> CreateRoom(CreateRoomDto dto)
    {
        var name = dto.Name.Trim();
        if (await db.Rooms.AnyAsync(r => r.Name == name))
            return Conflict("Room name is already taken.");

        var userId = CurrentUserId;
        var room = new Room
        {
            Name = name,
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow
        };
        room.Members.Add(new RoomMember
        {
            UserId = userId,
            JoinedAt = DateTime.UtcNow
        });

        db.Rooms.Add(room);
        await db.SaveChangesAsync();

        return StatusCode(StatusCodes.Status201Created,
            new RoomDto(room.Id, room.Name, 1, true, room.CreatedAt, room.CreatedById));
    }

    [HttpPost("{id:int}/join")]
    public async Task<ActionResult> JoinRoom(int id)
    {
        var roomExists = await db.Rooms.AnyAsync(r => r.Id == id);
        if (!roomExists) return NotFound("Room not found.");

        var userId = CurrentUserId;
        var alreadyJoined = await db.RoomMembers.AnyAsync(m => m.RoomId == id && m.UserId == userId);
        if (!alreadyJoined)
        {
            db.RoomMembers.Add(new RoomMember
            {
                RoomId = id,
                UserId = userId,
                JoinedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
        }

        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> DeleteRoom(int id)
    {
        var room = await db.Rooms.FirstOrDefaultAsync(r => r.Id == id);
        if (room is null) return NotFound("Room not found.");
        if (room.CreatedById != CurrentUserId)
            return StatusCode(StatusCodes.Status403Forbidden, "Only the room creator can delete this room.");

        db.Rooms.Remove(room);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}/leave")]
    public async Task<ActionResult> LeaveRoom(int id)
    {
        var userId = CurrentUserId;
        var membership = await db.RoomMembers.FindAsync(id, userId);
        if (membership is null) return NotFound("You are not a member of this room.");

        db.RoomMembers.Remove(membership);
        await db.SaveChangesAsync();

        return NoContent();
    }

    [HttpGet("{id:int}/members")]
    public async Task<ActionResult<List<RoomMemberDto>>> GetMembers(int id)
    {
        var roomExists = await db.Rooms.AnyAsync(r => r.Id == id);
        if (!roomExists) return NotFound("Room not found.");

        var members = await db.RoomMembers
            .Where(m => m.RoomId == id)
            .OrderBy(m => m.JoinedAt)
            .Select(m => new RoomMemberDto(
                m.User.Id,
                m.User.Username,
                m.User.DisplayName,
                m.User.PhotoUrl))
            .ToListAsync();

        return members;
    }

    [HttpGet("{id:int}/messages")]
    public async Task<ActionResult<List<MessageDto>>> GetMessages(int id)
    {
        var userId = CurrentUserId;
        var isMember = await db.RoomMembers.AnyAsync(m => m.RoomId == id && m.UserId == userId);
        if (!isMember) return Forbid();

        var messages = await db.Messages
            .Where(m => m.RoomId == id)
            .OrderByDescending(m => m.SentAt)
            .Take(50)
            .Select(m => new MessageDto(
                m.Id,
                m.RoomId,
                m.UserId,
                m.User.Username,
                m.User.DisplayName,
                m.User.PhotoUrl,
                m.Content,
                m.SentAt))
            .ToListAsync();

        messages.Reverse();
        return messages;
    }
}