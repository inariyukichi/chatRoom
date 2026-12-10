package com.example.chat_room;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class roguinn {
    private final MockDatabaseService database;

    public roguinn(MockDatabaseService database) {
        this.database = database;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody(required = false) LoginRequest request) {
        if (request == null || isBlank(request.email()) || isBlank(request.password())) {
            return ResponseEntity.badRequest()
                    .body(new ApiMessage("メールアドレスとパスワードを入力してください。"));
        }
        var user = database.authenticateMockUser(request.email().trim(), request.password());
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiMessage("メールアドレスまたはパスワードが違います。"));
        }
        MockDatabaseService.User authenticatedUser = user.orElseThrow();
        return ResponseEntity.ok(new LoginResponse(
                authenticatedUser.id(), authenticatedUser.name(), authenticatedUser.email()));
    }

    @GetMapping("/rooms")
    public List<MockDatabaseService.Room> getRooms(@RequestParam long userId) {
        return database.getRoomsForUser(userId);
    }

    @GetMapping("/rooms/{roomId}/members/{userId}")
    public ResponseEntity<?> checkMembership(
            @PathVariable long roomId,
            @PathVariable long userId) {
        if (!database.roomExists(roomId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiMessage("ルームが見つかりません。"));
        }
        return ResponseEntity.ok(
                new MembershipResponse(roomId, userId, database.isMember(roomId, userId)));
    }

    @GetMapping("/rooms/{roomId}/messages")
    public ResponseEntity<?> getMessages(
            @PathVariable long roomId,
            @RequestParam long userId) {
        if (!database.roomExists(roomId)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiMessage("ルームが見つかりません。"));
        }
        if (!database.isMember(roomId, userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiMessage("このルームのメンバーではありません。"));
        }
        return ResponseEntity.ok(database.getMessages(roomId));
    }

    @PostMapping("/rooms/{roomId}/messages")
    public ResponseEntity<?> postMessage(
            @PathVariable long roomId,
            @RequestBody CreateMessageRequest request) {
        if (!database.roomExists(roomId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ApiMessage("ルームが見つかりません。"));
        }
        if (request == null || request.userId() == null || isBlank(request.content())) {
            return ResponseEntity.badRequest()
                    .body(new ApiMessage("userIdとメッセージ本文を入力してください。"));
        }
        if (!database.isMember(roomId, request.userId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiMessage("このルームのメンバーではありません。"));
        }
        MockDatabaseService.Message message;
        try {
            message = database.addMessage(roomId, request.userId(), request.content().trim());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiMessage(e.getMessage()));
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(message);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    public record LoginRequest(String email, String password) {
    }

    public record LoginResponse(long id, String name, String email) {
    }

    public record CreateMessageRequest(Long userId, String content) {
    }

    public record MembershipResponse(long roomId, long userId, boolean member) {
    }

    public record ApiMessage(String message) {
    }
}
