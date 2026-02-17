import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function CreatePoll(){

  const [question,setQuestion] = useState("");
  const [options,setOptions] = useState(["",""]);
  const navigate = useNavigate();

  const createPoll = async () => {

    const res = await axios.post(
      "http://localhost:8080/api/polls",
      {
        question,
        options: options.map(o=>({text:o}))
      }
    );

    navigate(`/poll/${res.data.id}`);
  };

  return (
    <div>
      <h2>Create Poll</h2>

      <input
        placeholder="Question"
        onChange={e=>setQuestion(e.target.value)}
      />

      {options.map((op,i)=>(
        <input
          key={i}
          placeholder={`Option ${i+1}`}
          onChange={e=>{
            const arr=[...options];
            arr[i]=e.target.value;
            setOptions(arr);
          }}
        />
      ))}

      <button onClick={createPoll}>Create</button>
    </div>
  );
}
