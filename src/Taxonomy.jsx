import { useLocation } from "react-router-dom";

import Nav from './Navigation.jsx'

function Taxonomy() {
    const {state} = useLocation();
    if (!state) {
        return <><Nav /><p>No data, go back and search.</p></>
    }
    console.log(state);
    const {organism, children} = state;

    const data = children.map(clade => <li key={clade}>{clade}</li>)

    return (
        <>
            <Nav />
            <h1>{organism}</h1>
            <ul>
                {data}
            </ul>
        </>
    )
}

export default Taxonomy;