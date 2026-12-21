package com.example.chat_room;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// 起動時に、テスト用の初期利用者をDBへ入れる
@Component
public class InitialUserInitializer implements ApplicationRunner {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public InitialUserInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        createUserIfAbsent("山田太郎", "student1@example.com", "dummy_hash_001");
        createUserIfAbsent("佐藤花子", "student2@example.com", "dummy_hash_002");
        createUserIfAbsent("田中先生", "teacher1@example.com", "dummy_hash_003");
    }

    private void createUserIfAbsent(String name, String email, String password) {
        // すでに同じメールアドレスがあれば、二重に作らない
        if (userRepository.findByEmailIgnoreCase(email).isEmpty()) {
            String passwordHash = passwordEncoder.encode(password);
            userRepository.save(new User(name, email, passwordHash));
        }
    }
}