package com.example.chat_room;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

// usersテーブルを読み書きするための窓口
public interface UserRepository extends JpaRepository<User, Long> {
    // メールアドレスで利用者を探す。大文字と小文字は区別しない
    Optional<User> findByEmailIgnoreCase(String email);
}