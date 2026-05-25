'use client';
import { useState, useEffect, useRef } from 'react';
import { Room, RoomEvent } from 'livekit-client';

export default function Home() {
  const [roomConnected, setRoomConnected] = useState(false);
  const [token, setToken] = useState('');
  const [roomName, setRoomName] = useState('my-room');
  const roomRef = useRef(null);

  // 金币系统
  const INITIAL_COINS = 100;
  const DAILY_REWARD = 30;
  const [coins, setCoins] = useState(INITIAL_COINS);

  // 礼物系统
  const gifts = [
    { name: '小心心', emoji: '❤️', cost: 10 },
    { name: '玫瑰', emoji: '🌹', cost: 20 },
    { name: '啤酒', emoji: '🍺', cost: 50 },
    { name: '跑车', emoji: '🏎️', cost: 200 },
    { name: '火箭', emoji: '🚀', cost: 500 },
  ];
  const [giftLog, setGiftLog] = useState([]);

  // 签到逻辑
  useEffect(() => {
    const today = new Date().toDateString();
    const lastSignDate = localStorage.getItem('lastSignDate');
    const storedCoins = localStorage.getItem('coins');

    if (storedCoins) {
      setCoins(Number(storedCoins));
    }

    if (lastSignDate !== today) {
      const newCoins = (storedCoins ? Number(storedCoins) : INITIAL_COINS) + DAILY_REWARD;
      setCoins(newCoins);
      localStorage.setItem('coins', newCoins);
      localStorage.setItem('lastSignDate', today);
      alert('今日签到成功！获得 30 金币~');
    }
  }, []);

  // 加入房间
  async function joinRoom() {
    const response = await fetch('https://livekit-token-server.vercel.app/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomName }),
    });
    const tokenData = await response.text();
    setToken(tokenData);

    const room = new Room();
    roomRef.current = room;

    room.on(RoomEvent.Connected, () => {
      setRoomConnected(true);
    });

    await room.connect('wss://yuyinting-si9w1yl3.livekit.cloud', tokenData);
  }

  // 离开房间
  function leaveRoom() {
    if (roomRef.current) {
      roomRef.current.disconnect();
      setRoomConnected(false);
    }
  }

  // 发送礼物
  function sendGift(gift) {
    if (coins >= gift.cost) {
      setCoins(prev => prev - gift.cost);
      localStorage.setItem('coins', coins - gift.cost);
      setGiftLog(prev => [...prev, { ...gift, time: new Date().toLocaleTimeString() }]);
    } else {
      alert('金币不足，快去签到领金币吧！');
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>🎤 我的语音厅</h1>
      <p>💰 当前金币：{coins}</p>

      {/* 房间操作区 */}
      <div style={{ margin: '20px 0' }}>
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="输入房间名称"
          style={{ padding: '8px', width: '60%', marginRight: '10px' }}
        />
        {!roomConnected ? (
          <button
            onClick={joinRoom}
            style={{ padding: '8px 16px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            进入语音厅
          </button>
        ) : (
          <button
            onClick={leaveRoom}
            style={{ padding: '8px 16px', backgroundColor: '#ff4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            离开房间
          </button>
        )}
      </div>

      {/* 礼物区 */}
      {roomConnected && (
        <div style={{ margin: '20px 0' }}>
          <h3>🎁 礼物互动区</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {gifts.map((gift, index) => (
              <button
                key={index}
                onClick={() => sendGift(gift)}
                style={{
                  padding: '10px 15px',
                  backgroundColor: '#f0f0f0',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                {gift.emoji} {gift.name} ({gift.cost}金币)
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 礼物记录 */}
      {giftLog.length > 0 && (
        <div style={{ border: '1px solid #eee', borderRadius: '8px', padding: '15px', marginTop: '20px' }}>
          <h4>礼物记录</h4>
          {giftLog.slice(-5).map((log, index) => (
            <p key={index} style={{ margin: '5px 0' }}>
              [{log.time}] 送出了 {log.emoji} {log.name}
            </p>
          ))}
        </div>
      )}

      {/* 房间状态 */}
      {roomConnected && (
        <div style={{ border: '1px solid #eee', borderRadius: '8px', padding: '20px', textAlign: 'center', marginTop: '20px' }}>
          <p style={{ color: 'green' }}>✅ 已成功连接到房间：{roomName}</p>
          <p>现在你可以语音聊天，也可以给房间里的人送礼物啦！</p>
        </div>
      )}
    </div>
  );
}
