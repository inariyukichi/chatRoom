package com.example.chat_room;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// ログイン、ログイン中の利用者確認、ログアウトの窓口
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class LoginController {
    private static final String SESSION_USER_ID = "userId";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public LoginController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request,
            HttpSession session) {
        if (request == null
                || isBlank(request.email())
                || isBlank(request.password())) {
            return ResponseEntity.badRequest()
                    .body(new ApiMessage("メールアドレスとパスワードを入力してください。"));
        }

        User user = userRepository
                .findByEmailIgnoreCase(request.email().trim())
                .orElse(null);

        if (user == null
                || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiMessage("メールアドレスまたはパスワードが違います。"));
        }

        // ログインできた利用者のIDをセッションへ入れる
        session.setAttribute(SESSION_USER_ID, user.getId());
        return ResponseEntity.ok(toResponse(user));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpSession session) {
        Object userId = session.getAttribute(SESSION_USER_ID);
        if (!(userId instanceof Long id)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiMessage("ログインしていません。"));
        }

        return userRepository.findById(id)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(toResponse(user)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiMessage("ログインしていません。")));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiMessage> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(new ApiMessage("ログアウトしました。"));
    }

    private LoginResponse toResponse(User user) {
        return new LoginResponse(user.getId(), user.getName(), user.getEmail());
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    public record LoginRequest(String email, String password) {
    }

    public record LoginResponse(Long id, String name, String email) {
    }

    public record ApiMessage(String message) {
    }
}