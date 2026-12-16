import { useLocation } from "react-router-dom";
import Nav from "./Navigation.jsx";

function isLeaf(node) {
    return !node.children?.length;
}

function countLeaves(node) {
    if (isLeaf(node)) return 1;
    return node.children.reduce((sum, child) => sum + countLeaves(child), 0);
}

function place(node, depth, start, table) {
    const leaves = countLeaves(node);
    table[start + Math.floor((leaves - 1) / 2)][depth] = node;

    let row = start;
    if (node.children) {
    for (const child of node.children) {
        place(child, depth + 1, row, table);
        row += countLeaves(child);
    }}
}

function buildRows(table) {
    return table.map((row, i) => (
        <tr key={i}>
            {row.map((node, j) => <td key={j} className={node? "clade" : ""}>{node?.name}</td>)}
        </tr>
    ));
}

function Cladogram() {
    const { state } = useLocation();
    const root = state?.root;
    if (!root) {
        return <><Nav /><p>No data, go back and search.</p></>;
    }

    const n = countLeaves(root);
    const table = Array.from({ length: n }, () =>
        Array(root.maxDepth + 1).fill(null)
    );
    place(root, 0, 0, table);

    return (
        <>
            <Nav />
            <h1>{root.name}</h1>
            <table>
                <tbody>{buildRows(table)}</tbody>
            </table>
        </>
    );
}

export default Cladogram;