import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Nav from "./Navigation.jsx";

const BASE = "https://api.checklistbank.org/dataset/3LR";

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchJson(url, retries = 4) {
  if (retries < 4) await sleep(250);
  const res = await fetch(url);
  if (res.status === 429 && retries > 0) {
    await sleep(1000 * 2 ** (4 - retries));
    return fetchJson(url, retries - 1);
  }
  if (res.status === 429) {
    throw new Error("Too many requests. Try without common names or reduce levels.");
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status} for ${url}\n${body.slice(0, 200)}`);
  }
  return res;
}

async function findClade(name) {
  const res = await fetchJson(`${BASE}/nameusage/search?q=${encodeURIComponent(name)}&type=EXACT`)
  const json = await res.json()
  if (!json.result?.length) throw new Error(`No match for "${name}"`)
  const { id, usage, vernacularNames } = json.result[0]
  const commonName = vernacularNames?.find(set => set.language == "eng")?.name ?? null
  return { id, name: usage.name.scientificName, commonName}
}

// CHANGED #6: findCommonName deleted, replaced by getCommonNames below

async function getCommonNames(rootId) {
  const map = new Map();
  let offset = 0;
  for (let page = 0; page < 10; page++) {
    const res = await fetchJson(`${BASE}/nameusage/search?TAXON_ID=${rootId}&limit=1000&offset=${offset}`);
    const json = await res.json();
    const results = json.result ?? [];
    for (const r of results) {
      const cn = r.vernacularNames?.find(v => v.language === "eng")?.name;
      if (cn) map.set(r.usage.name.scientificName, cn);
    }
    if (results.length < 1000) break;
    offset += 1000;
  }
  return map;
}

async function getChildren(id) {
  let allChildren = [];
  let offset = 0;

  while (true) {
      const url = `${BASE}/tree/${id}/children?extinct=false&limit=1000&offset=${offset}`;

      const response = await fetchJson(url);
      const data = await response.json();

      if (!data.result) break
      allChildren.push(...data.result);

      if (data.result.length < 1000) {
          break;
      }

      offset += 1000
  }
  const seen = new Set();
  return allChildren.filter(c => !seen.has(c.name) && seen.add(c.name));
}

async function buildNode(id, parent, name, commonName, height, maxDepth, names) {
  const node = { name, parent, commonName,  height, maxDepth, children: null };
  if (height < maxDepth) {
    const children = await getChildren(id);
    node.children = [];
    for (const child of children) {
      node.children.push(await buildNode(child.id, name, child.name, names.get(child.name) ?? null, height + 1, maxDepth, names));
    }
  }
  return node
}

function App() {
  const clade = useRef("");
  const levels = useRef("2");
  const useCommon = useRef(false)
  const optionsPanel = useRef(null)
  const optionsButton = useRef(null)
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const taxonomySubmit = async (event) => {
    event.preventDefault();
    try {
      setLoading(true)
      const { id, name } = await findClade(clade.current.value)
      const children = (await getChildren(id)).map(name => name.name)
      navigate("/taxonomy", {state: { organism: name, children}})
    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const cladeSubmit = async (event) => {
    event.preventDefault()
    try {
      setLoading(true)
      window.sessionStorage.setItem("level", levels.current.value);
      window.sessionStorage.setItem("useCommon", useCommon.current.checked);
      const cName = useCommon.current.checked
      const { id, name, commonName } = await findClade(clade.current.value)
      const names = cName ? await getCommonNames(id) : new Map();
      const root = await buildNode(id, "", name, names.get(name) ?? commonName, 0, Number(levels.current.value), names)
      navigate("/taxonomy/cladogram", { state: { root, cName } })
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false)
    }
  };

  function dropDown() {
    const button = optionsButton.current;
    const panel = optionsPanel.current;

    if (panel.style.display === "flex") {
      panel.style.display = "none";
      button.style.backgroundColor= "var(--white)"
      button.style.color = "var(--gray)"
      button.style.borderColor = "var(--gray)"
    } else {
      panel.style.display = "flex";
      button.style.backgroundColor= "var(--medGreen)"
      button.style.color = "var(--darkGreen)"
      button.style.borderColor = "var(--darkGreen)"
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
            <div className="options">
              <label htmlFor="levels">Number of levels: </label>
              <input id="levels" type="number" ref={levels} defaultValue={window.sessionStorage.getItem("level") ?? 2}/>
            </div>
            <div className="options">
              <label htmlFor="commonName">Use common names?</label>
              <input id="commonName" type="checkbox" ref={useCommon} defaultChecked={window.sessionStorage.getItem("useCommon") === "true"}/>
            </div>
          </div>
        </div>
        <br/>
        {loading && <div className="spinner" />}
        <button className="submitButton" type="submit" disabled={loading}>See Children</button>
        <button className="submitButton" type="button" onClick={cladeSubmit} disabled={loading}>Make Cladogram</button>
      </form>
      <p>A cladogram is a diagram used in cladistics to show evolutionary relations (common descent) between groups of organisms. Cladograms are a type (subset) of phylogenetic trees that do not normally show evolutionary time but are required to meet specific criteria defined by cladistics.</p>
      <p>To start try typing Hominidae, Felidae, Canidae, or maybe something bigger like Primates or Mammalia</p>
      <p><strong>Made by Mark McReynolds at the University of Maryland</strong></p>
    </>
  );
}

export default App;