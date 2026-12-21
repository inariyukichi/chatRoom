package com.example.chat_room;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.List;
import java.util.Map;

//データを返す窓口　戻り値がそのままJSONデータとして返る
@RestController
// React（localhost:5173）からのアクセスを許可
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {
    //窓口がDB(Repository)を手元に持つための処理

    //Repositoryを保持する
    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;

    public RoomController(RoomRepository roomRepository, RoomMemberRepository roomMemberRepository){
        this.roomRepository = roomRepository;
        this.roomMemberRepository = roomMemberRepository;
    }

    @GetMapping("/api/rooms")
    //?userId=1 の形で来た数字を引数で受け取る
    public List<Room> rooms(@RequestParam int userId){
        //自分が入っているルームのidだけを集める
        List<Integer> roomIds = roomMemberRepository.findByUserId(userId)
            .stream()
            .map(member -> member.getRoomId())
            .toList();
        //集めたidのルームだけをDBから読む
        return roomRepository.findAllById(roomIds);
    }

    //@Post 新規作成用
    @PostMapping("/api/rooms")
    //@RequestBody Map<String, String> body 
    //      送られてきたJSONをMapの形にして受け取る
    public Room create(@RequestBody Map<String, String> body) {
        Room room = new Room(body.get("roomName"));
        Room saved = roomRepository.save(room);
        //作った人をメンバーとして記録する
        int userId = Integer.parseInt(body.get("userId"));
        roomMemberRepository.save(new RoomMember(saved.getId(), userId));
        return saved;
    }

    @DeleteMapping("/api/rooms/{id}/members/{userId}")
    @Transactional
    public void leave(@PathVariable int id, @PathVariable int userId) {
        roomMemberRepository.deleteByRoomIdAndUserId(id, userId);
        //メンバーが0人になったらルーム自体も消す
        if (roomMemberRepository.countByRoomId(id) == 0) {
            roomRepository.deleteById(id);
        }
    }
}
