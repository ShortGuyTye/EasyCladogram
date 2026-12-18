import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import Nav from "./Navigation.jsx";

const BASE = "https://api.checklistbank.org/dataset/3LR";

async function findClade(name) {
  const res = await fetch(`${BASE}/nameusage/search?q=${name}&type=EXACT`)
  const json = await res.json()
  if (!json.result?.length) throw new Error(`No match for "${name}"`)
  const { id, usage } = json.result[0]
  return { id, name: usage.name.scientificName }
}

async function getChildren(id) {
  let allChildren = [];
  let offset = 0;

  while (true) {
      const url = `https://api.checklistbank.org/dataset/3LR/tree/${id}/children?extinct=false&limit=1000&offset=${offset}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!data.result) break
      allChildren.push(...data.result);

      if (data.result.length < 1000) {
          break;
      }

      offset += 1000
  }
  return allChildren;
}

async function buildNode(id, parent, name, height, maxDepth) {
  const node = { name, parent, height, maxDepth, children: null };
  if (height < maxDepth) {
    const children = await getChildren(id);
    node.children = await Promise.all(children.map(child => buildNode(child.id, name, child.name, height + 1, maxDepth)))
  }
  return node;
}

function App() {
  const clade = useRef("");
  const levels = useRef("2");
  const optionsPanel = useRef(null)
  const optionsButton = useRef(null)
  const navigate = useNavigate();

  const taxonomySubmit = async (event) => {
    event.preventDefault();
    try {
      const { id, name } = await findClade(clade.current.value)
      const children = (await getChildren(id)).map(name => name.name)
      navigate("/taxonomy", {state: { organism: name, children}})
    } catch (err) {
      alert(err.message);
    }
  };

  const cladeSubmit = async (event) => {
    event.preventDefault()
    try {
      const { id, name } = await findClade(clade.current.value)
      const root = await buildNode(id, "", name, 0, Number(levels.current.value))
      navigate("/taxonomy/cladogram", { state: { root } })
    } catch (err) {
      alert(err.message);
    }
  };

  function dropDown() {
    const button = optionsButton.current;
    const panel = optionsPanel.current;

    if (panel.style.display === "block") {
      panel.style.display = "none";
    } else {
      panel.style.display = "block";
    }
  }

  return (
    <>
      <Nav />
      <form onSubmit={taxonomySubmit}>
        <label htmlFor="apiSearch">Enter clade name: </label>
        <input id="apiSearch" type="text" ref={clade} />
        <hr />
        <div className="accordion">
          <button ref={optionsButton} type="button" onClick={dropDown}>+</button>
          <div ref={optionsPanel} className="optionsPanel">
            <label htmlFor="levels" className="options">Number of levels: </label>
            <input id="levels" type="number" ref={levels} defaultValue={2}/>
          </div>
        </div>
        <br/>
        <button className="submitButton" type="submit">See Children</button>
        <button className="submitButton" type="button" onClick={cladeSubmit}>Make Cladogram</button>
      </form>
    </>
  );
}

export default App;