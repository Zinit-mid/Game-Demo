import {readFileSync,appendFileSync} from "node:fs"
for(const file of ["Rocketbox.md","Babylon-LICENSE.md","Babylon-NOTICE.md"]){
 const license=readFileSync(file,"utf8").replaceAll("-->","-- >")
 appendFileSync("dist/index.html","\n<!--\n"+license+"\n-->\n")
}
