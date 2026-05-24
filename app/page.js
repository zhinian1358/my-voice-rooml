'use client';
import { useState, useEffect } from 'react';
import { LiveKitRoom, VideoConference } from '@livekit/react';
import '@livekit/react/dist/styles.css';

export default function Home() {
  const [roomConnected, setRoomConnected] = useState(false);
  const [token, setToken] = useState('');
  const [roomName, setRoomName] = useState('my-room');

  // 金币 + 每日签到
  const INITIAL_COINS = 100;
  const DAILY_REWARD = 30;
  const [coins, setCoins] = useState(INITIAL_COINS);

  useEffect(() => {
    const today = new Date().toDateString();
    const last = localStorage.getItem('lastSign');
    const storedCoins = localStorage.getItem('coins');

    if (storedCoins) setCoins(Number(storedCoins));

    if (last !== today) {
      const newCoins = (storedCoins ? Number(storedCoins) : INITIAL_COINS) + DAILY_REWARD;
      setCoins(newCoins);
      localStorage.setItem('coins', newCoins);
      localStorage.setItem('lastSign', today);
      alert('今日签到成功！获得 30 金币');
    }
  }, []);

  // 加入房间
  async function joinRoom() {
    const res = await fetch('https://livekit-token-server.vercel.app/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomName }),
    });
    const t = await res.text();
    setToken(t);
    setRoomConnected(true);
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>🎤 我的语音厅</h1>
      <p>💰 当前金币：{coins}</p>

      <div style={{ margin: '20px 0' }}>
        <input
          type="text"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          placeholder="输入房间名称"
          style={{ padding: '8px', width: '60%', marginRight: '10px' }}
        />
        <button
          onClick={joinRoom}
          style={{ padding: '8px 16px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          进入语音厅
        </button>
      </div>

      {roomConnected && token && (
        <div style={{ border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden' }}>
          <LiveKitRoom
            serverUrl="wss://yuyinting-si9w1yl3.livekit.cloud"
            token={token}
            connect={true}
            style={{ height: '600px' }}
          >
            <VideoConference />
          </LiveKitRoom>
        </div>
      )}
    </div>
  );
}
