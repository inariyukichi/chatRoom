package com.example.chat_room;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomMemberRepository extends JpaRepository<RoomMember, Integer> {
    //userIdで検索する（メソッド名からSQLが自動で作られる）
    List<RoomMember> findByUserId(int userId);

    //roomIdとuserIdの両方が合う行を消す
    void deleteByRoomIdAndUserId(int roomId, int userId);

    //そのルームのメンバー人数を数える
    long countByRoomId(int roomId);
}