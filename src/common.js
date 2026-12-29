const V=T.Vector3;
let treeSeed=217;
function randomTree(){treeSeed=treeSeed*16807%2147483647;return treeSeed/2147483647}
const jitter=()=>randomTree()-.5;
