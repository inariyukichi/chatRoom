package com.example.chat_room;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

//「誰がどのルームに入っているか」を記録する
@Entity
public class RoomMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    //入っているルームのid
    private int roomId;

    //入っている人のid（仮ログインのid）
    private int userId;

    public RoomMember() {
    }

    public RoomMember(int roomId, int userId) {
        this.roomId = roomId;
        this.userId = userId;
    }

    public int getId() {
        return id;
    }

    public int getRoomId() {
        return roomId;
    }

    public int getUserId() {
        return userId;
    }
}