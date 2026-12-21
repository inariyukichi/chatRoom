package com.example.chat_room;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// usersテーブルに対応する利用者データ
@Entity
@Table(name = "users")
public class User {
    // 利用者を区別する番号。DBが自動で付ける
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 画面に表示する名前
    @Column(nullable = false, length = 50)
    private String name;

    // ログインに使うメールアドレス。同じアドレスは登録できない
    @Column(nullable = false, length = 255, unique = true)
    private String email;

    // パスワードそのものではなく、ハッシュ化した文字列を保存する
    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    // DBから読み出すときに使う空のコンストラクタ
    public User() {
    }

    // 新しい利用者を作るときに使うコンストラクタ
    public User(String name, String email, String passwordHash) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }
}