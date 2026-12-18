import { useLocation } from "react-router-dom";
import Nav from "./Navigation.jsx";

function isLeaf(node) {
    return !node.children?.length;
}

function countLeaves(node) {
    if (isLeaf(node)) return 1;
    return node.children.reduce((sum, child) => sum + countLeaves(child), 0);
}

function midRow (leaves) {
    return Math.floor((leaves - 1) / 2)
}

function place(node, depth, start, table) {
    const leaves = countLeaves(node);
    table[start + midRow(leaves)][depth].node = node;

    if (isLeaf(node)) return;

    let row = start;
    const childRows = [];

    for (const child of node.children) {
        const childLeaves = countLeaves(child);
        childRows.push(row + midRow(childLeaves));
        place(child, depth + 1, row, table);
        row += childLeaves;
    }

    const first = childRows[0];
    const last = childRows[childRows.length - 1];
    for (let r = first + 1; r <= last; r++) {
        table[r][depth + 1].bracket = true;
    }
}

function buildRows(table, commonName) {
    return table.map((row, i) => (
        <tr key={i}>
            {row.map((cell, j) => {
                let name;
                const classes = [];
                if (cell.node) classes.push("clade");
                if (cell.bracket) classes.push("bracket");
                if (commonName && cell.node?.commonName) {
                    const fixedCommon = cell.node?.commonName
                    name = fixedCommon?.charAt(0).toUpperCase() + fixedCommon?.slice(1) + " (" + cell.node?.name + ")"
                } else name = cell.node?.name
                return (
                    <td key={j} className={classes.join(" ")}>
                        {name}
                    </td>
                );
            })}
        </tr>
    ));
}

function Cladogram() {
    const { state } = useLocation();
    const { root, cName: commonName } = state ?? {}
        if (!root) {
        return <><Nav /><p>No data, go back and search.</p></>;
    }

    const n = countLeaves(root);
    const table = Array.from({ length: n }, () =>
        Array.from({ length: root.maxDepth + 1 }, () => ({
            node: null,
            bracket: false,
        }))
    );
    place(root, 0, 0, table);

    return (
        <>
            <Nav />
            <h1>{root.name}</h1>
            <table>
                <tbody>{buildRows(table, commonName)}</tbody>
            </table>
        </>
    );
}

export default Cladogram;