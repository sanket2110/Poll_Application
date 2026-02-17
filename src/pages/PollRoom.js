import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "axios";

export default function PollRoom() {

  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [stompClient, setStompClient] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {

    // Fetch poll
    axios.get(`http://localhost:8080/api/polls/${id}`)
      .then(res => setPoll(res.data));

    const socket = new SockJS("http://localhost:8080/ws");

    const client = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,

      onConnect: () => {
        setConnected(true);

        client.subscribe(`/topic/poll/${id}`, (msg) => {
          setPoll(JSON.parse(msg.body));
        });
      },

      onDisconnect: () => {
        setConnected(false);
      }
    });

    client.activate();
    setStompClient(client);

    return () => {
      client.deactivate();
    };

  }, [id]);

  const vote = (index) => {

    if (!stompClient || !connected) {
      alert("Connecting... please wait");
      return;
    }

    let voterId = localStorage.getItem("voterId");

    if (!voterId) {
      voterId = crypto.randomUUID();
      localStorage.setItem("voterId", voterId);
    }

    stompClient.publish({
      destination: "/app/vote",
      body: JSON.stringify({
        pollId: id,
        optionIndex: index,
        voterId: voterId,
        ip: "demo"
      })
    });
  };

  if (!poll) return <h3>Loading...</h3>;

const totalVotes =
  poll.options.reduce((sum, o) => sum + o.votes, 0);

return (
  <div className="poll-container">
    <h2 className="poll-title">{poll.question}</h2>

    {!connected && (
      <p className="status">Connecting to live updates...</p>
    )}

    {poll.options.map((op, i) => {
      const percent =
        totalVotes === 0 ? 0 :
        Math.round((op.votes / totalVotes) * 100);

      return (
        <div key={i}>
          <button
            className="option-btn"
            onClick={() => vote(i)}
            disabled={!connected}
          >
            {op.text} ({op.votes})
          </button>

          <div className="result-bar">
            <div
              className="result-fill"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      );
    })}
  </div>
);

}
