// モックAPI(バックエンドにつなぐまでの仮の実装)
//
// 関数はすべて Promise を返す。fetch と同じ「await で待つ」書き方で呼べるので、
// あとで fetch に置き換えても、呼び出す側(ChatPage など)は変えなくてよい。
// ページを再読み込みすると、投稿したメッセージは消える(メモリ上のデータのため)。

// 設計書の「利用者」テーブル(パスワードは画面側で扱わないので持たない)
const USERS = [
  { id: 1, name: "山田太郎" },
  { id: 2, name: "佐藤花子" },
  { id: 3, name: "田中先生" },
];

// 設計書の「ルーム」テーブル
const ROOMS = [
  { id: 1, name: "お知らせ" },
  { id: 2, name: "課題相談" },
  { id: 3, name: "雑談" },
];

// 設計書の「ルームメンバー」テーブル
// lastReadMessageId は last_read_message_id(未読件数をつくるときに使う)
// 「雑談」には田中先生を入れていない。メンバーでない場合の確認に使える。
const ROOM_MEMBERS = [
  { roomId: 1, userId: 1, lastReadMessageId: 0 },
  { roomId: 1, userId: 2, lastReadMessageId: 0 },
  { roomId: 1, userId: 3, lastReadMessageId: 0 },
  { roomId: 2, userId: 1, lastReadMessageId: 0 },
  { roomId: 2, userId: 2, lastReadMessageId: 0 },
  { roomId: 2, userId: 3, lastReadMessageId: 0 },
  { roomId: 3, userId: 1, lastReadMessageId: 0 },
  { roomId: 3, userId: 2, lastReadMessageId: 0 },
];

// 設計書の「メッセージ」テーブル(body は content と書いている)
const MESSAGES = [
  { id: 1, roomId: 1, userId: 3, content: "明日の授業は2限から始まります。", createdAt: "2026-12-09T17:30:00+09:00" },
  { id: 2, roomId: 1, userId: 1, content: "了解です。", createdAt: "2026-12-09T17:45:00+09:00" },
  { id: 3, roomId: 2, userId: 2, content: "ログイン画面のPRを出しました。レビューをお願いします。", createdAt: "2026-12-10T09:05:00+09:00" },
  { id: 4, roomId: 2, userId: 1, content: "見ました。入力チェックの文言だけ直してほしいです。", createdAt: "2026-12-10T09:20:00+09:00" },
  { id: 5, roomId: 3, userId: 2, content: "お昼はどこで食べますか?", createdAt: "2026-12-10T11:50:00+09:00" },
];

// ---- 内部で使う小さな関数 ----

const wait = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

const isMember = (roomId, userId) =>
  ROOM_MEMBERS.some((m) => m.roomId === roomId && m.userId === userId);

const userName = (userId) =>
  USERS.find((u) => u.id === userId)?.name ?? "不明な利用者";

// 画面で投稿者名を出せるように、メッセージに userName を足す
const withUserName = (message) => ({ ...message, userName: userName(message.userId) });

const nextMessageId = () => Math.max(0, ...MESSAGES.map((m) => m.id)) + 1;

// ---- 画面から呼ぶ関数(あとで fetch に置き換える) ----

// 自分が参加しているルームの一覧
// 本物のAPI: GET /api/rooms?userId=
export async function getRooms(userId) {
  await wait();
  const roomIds = ROOM_MEMBERS.filter((m) => m.userId === userId).map((m) => m.roomId);
  return ROOMS.filter((room) => roomIds.includes(room.id));
}

// ルームの履歴(古い順)。メンバーでなければエラー
// 本物のAPI: GET /api/rooms/{roomId}/messages?userId=
export async function getMessages(roomId, userId) {
  await wait();
  if (!isMember(roomId, userId)) {
    throw new Error("このルームのメンバーではありません。");
  }
  return MESSAGES.filter((m) => m.roomId === roomId)
    .sort((a, b) => a.id - b.id)
    .map(withUserName);
}

// メッセージの投稿。空の本文やメンバー以外はエラー
// 本物のAPI: POST /api/rooms/{roomId}/messages  本文: { userId, content }
export async function postMessage(roomId, userId, content) {
  await wait();
  if (content.trim() === "") {
    throw new Error("メッセージを入力してください。");
  }
  if (!isMember(roomId, userId)) {
    throw new Error("このルームのメンバーではありません。");
  }
  const message = {
    id: nextMessageId(),
    roomId,
    userId,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  MESSAGES.push(message);
  return withUserName(message);
}
