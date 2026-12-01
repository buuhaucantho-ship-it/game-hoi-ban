/* ĐÁNH LỪA ONLINE V1: PeerJS host-authoritative, local state prototype. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const html=(s)=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick=(a)=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
const rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(12))).map(x=>x.toString(16).padStart(2,"0")).join("");
const codegen=()=>Array.from(crypto.getRandomValues(new Uint8Array(7))).map(x=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x%32]).join("");
const hostId=code=>"dlu-board-v1-"+code.toLowerCase();
const MEANS=["Thuốc độc","Dao","Búa","Dây thừng","Súng lục","Kéo","Rìu","Thuốc ngủ","Kim tiêm","Lửa","Dây điện","Chất tẩy rửa","Khí độc","Gối","Gậy gỗ","Nước sôi","Dao găm","Gạch","Điện giật","Cưa","Thanh sắt","Chất gây mê","Ống kim loại","Dây cáp","Chìa khóa nhọn","Vật nặng","Đạn","Thuốc trừ sâu","Khói độc","Bẫy sập","Đinh nhọn","Chìa vặn","Máy khoan","Que sắt","Bình khí","Mảnh kính","Mũi tên","Băng dính","Thanh gỗ","Lưỡi lam","Dầu nóng","Búa tạ","Dây xích","Đá lớn","Mảnh gốm","Chất ăn mòn","Kim loại nóng","Xẻng","Gậy bóng chày","Hơi ngạt"];
const CLUES=["Ly nước","Lọ thuốc","Điện thoại","Bật lửa","Đồng hồ","Chìa khóa","Khăn tay","Thẻ phòng","Ví da","Tờ báo","Máy ảnh","Hộp bánh","Chiếc nhẫn","Bông hoa","Vé xe","Bút máy","Sổ tay","Chai rượu","Kính mắt","Vòng cổ","Tai nghe","Găng tay","Hộp quà","Bức thư","Vé tàu","Ô dù","Cốc giấy","Chai nhựa","Bình nước","Khẩu trang","Balo","Bàn chải","Áo khoác","Nhẫn bạc","Ảnh chụp","Chiếc lá","Hóa đơn","Đèn pin","Thẻ ngân hàng","Hộp diêm","Mũ bảo hiểm","Đồng xu","Con dấu","Túi xách","Chiếc cốc","Dây chuyền","Đĩa CD","Hộp cơm","Bánh mì","Quyển sách","Trái táo","Hộp sữa","Chiếc lược","Móc khóa","Chiếc hộp","Mắt kính","Vòng tay","Chiếc bút","Lá thư","Giấy ghi chú"];
const SCENES=[
["cause","NGUYÊN NHÂN TỬ VONG",["Ngạt thở","Mất máu","Ngộ độc","Bệnh tật","Chấn thương nghiêm trọng","Tai nạn"],true],
["place","ĐỊA ĐIỂM GÂY ÁN",["Nhà riêng","Khách sạn","Văn phòng","Kho hàng","Hẻm nhỏ","Công viên"],true],
["body","TÌNH TRẠNG THI THỂ",["Nguyên vẹn","Biến dạng","Không nguyên vẹn","Cứng đờ","Đang phân hủy","Còn ấm"],false],
["duration","THỜI LƯỢNG GÂY ÁN",["Tức thời","Rất nhanh","Trong vài phút","Kéo dài","Từ từ","Nhiều giờ"],false],
["weather","THỜI TIẾT",["Nắng","Mưa","Gió mạnh","Nóng bức","Lạnh giá","Ẩm ướt"],false],
["traces","DẤU VẾT TRÊN THI THỂ",["Đầu","Ngực","Bụng","Tay","Chân","Toàn thân"],false],
["form","DẠNG VẬT CHỨNG",["Rắn","Lỏng","Khí","Bột","Mảnh vụn","Sợi/vải"],false],
["size","KÍCH THƯỚC VẬT CHỨNG",["Rất nhỏ","Nhỏ","Trung bình","Lớn","Cồng kềnh","Không rõ"],false],
["surface","BỀ MẶT VẬT CHỨNG",["Nhẵn","Thô ráp","Sắc nhọn","Trơn trượt","Bẩn","Dính chất lỏng"],false],
["sound","DẤU VẾT ÂM THANH",["Im lặng","Tiếng cãi vã","Tiếng vỡ","Tiếng bước chân","Tiếng máy móc","Không ai nghe thấy"],false],
["time","THỜI ĐIỂM XẢY RA",["Rạng sáng","Buổi sáng","Buổi trưa","Buổi chiều","Buổi tối","Nửa đêm"],false],
["blood","MỨC ĐỘ CHẢY MÁU",["Không có","Ít","Vừa","Nhiều","Loang rộng","Khó xác định"],false],
["corpse","TƯ THẾ THI THỂ",["Nằm ngửa","Nằm sấp","Nghiêng","Ngồi","Gục xuống","Khó xác định"],false],
["location","TÌNH TRẠNG HIỆN TRƯỜNG",["Gọn gàng","Xáo trộn","Có vật vỡ","Có nước","Có khói","Không rõ"],false]];
const sceneBy=id=>SCENES.find(s=>s[0]===id);
const rolesText={
"Pháp y":"Biết hung thủ và đáp án. Đánh dấu thông tin trên bảng giám định, không trực tiếp tiết lộ bằng lời.",
"Hung thủ":"Chọn đúng một phương thức và một vật chứng của mình. Che giấu danh tính và dẫn hướng sai cuộc điều tra.",
"Đồng phạm":"Biết danh tính hung thủ và đáp án sau khi hung thủ lựa chọn. Hỗ trợ đánh lạc hướng.",
"Nhân chứng":"Biết hai người thuộc phe tội phạm (Hung thủ và Đồng phạm) nhưng không biết ai giữ vai nào.",
"Cảnh sát tha hóa":"Vai trò MỞ RỘNG (10+ người): thuộc phe tội phạm, biết Hung thủ sau khi đáp án được chọn, không biết cặp chứng cứ. Được tham gia thảo luận và giải án một lần như người khác.",
"Điều tra viên":"Phân tích các thẻ công khai và manh mối pháp y. Chỉ có một lần chính thức giải án."
};
let isHost=false,peer=null,connection=null,room=null,secretToken=null,self=null,server=null,selectedOther=null,cardView=null,guess={target:"",means:"",clue:""},selectedCrime={means:"",clue:""};
let chosenRoles={accomplice:true,witness:true,corrupt:true};
function configuredRoles(capacity){const n=capacity-1,roles=["Hung thủ"];if(chosenRoles.accomplice&&n>=2)roles.push("Đồng phạm");if(chosenRoles.witness&&chosenRoles.accomplice&&n>=3)roles.push("Nhân chứng");if(chosenRoles.corrupt&&capacity>=10&&n>=4)roles.push("Cảnh sát tha hóa");return roles;}
function voteOptions(){return server?.vote?.choices||[];}
function voteCounts(){const v=server.vote;return v?v.choices.map(id=>({id,title:sceneBy(id)?.[1]||id,count:Object.values(v.ballots).filter(x=>x===id).length})):[];}
function message(t){$("toasts").innerHTML='<div class="toast">'+html(t)+'</div>';setTimeout(()=>$("toasts").replaceChildren(),2600)}
function fail(t){$("landingError").textContent=t;message(t)}
function show(){ $("landing").hidden=true;$("game").hidden=false;}
function promptModal(title,content,buttons){$("modalTitle").textContent=title;$("modalBody").innerHTML=content;$("modalActions").replaceChildren();buttons.forEach(b=>{let e=document.createElement("button");e.textContent=b[0];if(b[2])e.className=b[2];e.onclick=b[1];$("modalActions").append(e)});$("modal").hidden=false}
function closeModal(){$("modal").hidden=true}
function card(item,selectable=false,chosen=false,handler="",extra=""){
const isClue=item.kind==="c";
const icon=window.DanhLuaVector?window.DanhLuaVector(item.label,isClue?"clue":"means"):(isClue?"◇":"✦");
return '<button type="button" class="card '+(isClue?"clue ":"")+(chosen?"selected":"")+'" data-action="'+(handler||"inspect")+'" data-id="'+html(item.id)+'" data-label="'+html(item.label)+'" data-kind="'+item.kind+'" '+extra+' aria-label="Xem thẻ '+html(item.label)+'"><span class="category">'+(isClue?"VẬT CHỨNG":"PHƯƠNG THỨC")+'</span><span class="art" aria-hidden="true">'+icon+'</span><span class="name">'+html(item.label)+'</span></button>';
}
function setScreen(title,phase,info){$("phaseTitle").textContent=title;$("stateSmall").textContent=phase;$("banner").textContent=info;$("roomCode").textContent=room||"------";}
function peopleSide(people,host){
const onlineCount=people.filter(p=>p.online).length;
$("side").innerHTML='<h3>Thành viên · '+onlineCount+'/'+people.length+'</h3>'+people.map(p=>'<div class="player '+(p.online?"":"off")+'"><b>'+html(p.name)+'</b><span class="pill '+(p.badge===false?"bad":"")+'">'+(p.online?"● ":"○ ")+(p.badge===false?"Hết huy hiệu":p.roleSeen?"Đã xem vai":"Kết nối")+'</span></div>').join("")+'<p class="muted small">Thông tin vai trò và đáp án chỉ gửi riêng theo quyền của từng người.</p>'+(host?'<p class="muted small">Quản trò (pháp y) giữ tab này mở suốt trận.</p>':'');
}
function phaseTitle(p){return ({lobby:"Phòng chờ",cards:"Phát bộ chứng cứ",roles:"Tiết lộ vai trò",crime:"Vụ án bí mật",scene:"Giám định hiện trường",vote:"Bỏ phiếu bảng bổ sung",discussion:"Tranh luận & giải án",reversal:"Nhận diện nhân chứng",ended:"Kết thúc vụ án"})[p]||"Đang kết nối"}
function copy(t){if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>message("Đã sao chép liên kết")).catch(()=>fallbackCopy(t));else fallbackCopy(t)}
function fallbackCopy(t){promptModal("Sao chép đường dẫn",'<input readonly value="'+html(t)+'">',[["Đóng",closeModal,"primary"]])}
function createRoom(){
if(typeof Peer==="undefined"){fail("Chưa tải được thư viện WebRTC. Hãy kiểm tra mạng rồi thử lại.");return;}
const capacity=Number($("capacity").value);const special=$("special").checked&&capacity>=10;
room=codegen();isHost=true;
chosenRoles={accomplice:capacity>=6,witness:capacity>=6,corrupt:special};
server={capacity,special,rolesConfig:{...chosenRoles},phase:"lobby",round:0,people:[],markers:{},active:[],spare:[],vote:null,murderer:null,answer:null,winner:null,accusations:[],replaced:false,connections:new Map(),created:Date.now()};
peer=new Peer(hostId(room));
peer.on("open",()=>{show();renderHost();message("Phòng đã tạo")});
peer.on("connection",conn=>hostConnect(conn));
peer.on("error",e=>{message("Kết nối phòng: "+(e.type||e.message));if(server.phase==="lobby")$("banner").textContent="Nếu mã phòng trùng, thử tạo phòng mới."});
peer.on("disconnected",()=>message("Tạm mất tín hiệu kết nối. Giữ nguyên tab để hệ thống thử nối lại."));
}
function hostConnect(conn){
conn.on("data",data=>processHostData(conn,data));
conn.on("close",()=>{for(const p of server.people)if(p.conn===conn){p.online=false;p.conn=null;}broadcast();});
conn.on("error",()=>message("Một thiết bị bị ngắt kết nối"));
}
function processHostData(conn,d){
if(!d||typeof d!=="object")return;
if(d.type==="hello"){
const token=String(d.token||"").slice(0,96);let p=server.people.find(x=>x.token===token&&token.length>20);
if(!p){
 if(server.phase!=="lobby"){conn.send({type:"error",message:"Ván đã bắt đầu, không nhận người mới."});conn.close();return}
 if(server.people.length>=server.capacity-1){conn.send({type:"error",message:"Phòng đã đủ chỗ."});conn.close();return}
 let name=String(d.name||"").trim().slice(0,22)||"Điều tra viên";
 name=name.replace(/[<>]/g,"");
 if(server.people.some(x=>x.name.toLowerCase()===name.toLowerCase()))name=name+" "+(server.people.length+1);
 p={id:"P"+(server.people.length+1),token:token.length>20?token:rnd(),name,conn:null,online:true,cards:[],role:null,roleSeen:false,badge:true};
 server.people.push(p);
}
if(p.conn&&p.conn!==conn)try{p.conn.close()}catch(_){}
p.conn=conn;p.online=true;conn.send({type:"welcome",id:p.id,token:p.token,room});broadcast();return;
}
const p=server.people.find(x=>x.conn===conn&&x.online);
if(!p){conn.send({type:"error",message:"Thiết bị chưa được xác thực."});return;}
if(d.type==="seen"&&server.phase==="roles"){p.roleSeen=true;broadcast();return}
if(d.type==="vote"&&server.phase==="vote"&&server.vote&&server.vote.choices.includes(d.scene)){
 if(server.vote.ballots[p.id])return;
 server.vote.ballots[p.id]=d.scene;
 if(Object.keys(server.vote.ballots).length===server.people.length){finishVote();}else broadcast();
 return;
}
if(d.type==="pick"&&server.phase==="crime"&&p.role==="Hung thủ"){
let m=p.cards.find(x=>x.id===d.means&&x.kind==="m"),c=p.cards.find(x=>x.id===d.clue&&x.kind==="c");
if(!m||!c||server.answer)return;
server.answer={seat:p.id,means:m.id,clue:c.id};broadcast();return;
}
if(d.type==="accuse"&&["scene","discussion"].includes(server.phase)&&p.badge){
const target=server.people.find(x=>x.id===d.target&&x.id!==p.id);
if(!target)return;
const m=target.cards.find(x=>x.id===d.means&&x.kind==="m"),c=target.cards.find(x=>x.id===d.clue&&x.kind==="c");
if(!m||!c)return;
p.badge=false;const correct=server.answer&&server.answer.seat===target.id&&server.answer.means===m.id&&server.answer.clue===c.id;
server.accusations.push({from:p.name,target:target.name,means:m.label,clue:c.label,correct:!!correct,round:server.round});
if(correct){if(server.people.some(x=>x.role==="Nhân chứng"))server.phase="reversal";else{server.phase="ended";server.winner="investigation";}}
if(conn.open)conn.send({type:"verdict",correct:!!correct});
broadcast();return;
}
}
function publicView(){
return {room,capacity:server.capacity,special:server.special,phase:server.phase,round:server.round,people:server.people.map(p=>({id:p.id,name:p.name,online:p.online,roleSeen:p.roleSeen,badge:p.badge,cards:p.cards})),markers:server.markers,active:server.active.map(id=>sceneBy(id)),vote:server.vote?{choices:server.vote.choices.map(id=>sceneBy(id)),counts:voteCounts(),submitted:Object.keys(server.vote.ballots).length,total:server.people.length}:null,replaced:server.replaced,accusations:server.accusations,answered:!!server.answer,winner:server.winner};
}
function privateView(p){
if(server.phase==="lobby"||server.phase==="cards")return {};
const obj={role:p.role,roleText:rolesText[p.role],voteSubmitted:server.phase==="vote"?!!server.vote?.ballots[p.id]:false};
if(["crime","scene","vote","discussion","reversal","ended"].includes(server.phase)){
const killer=server.people.find(q=>q.role==="Hung thủ"),partner=server.people.find(q=>q.role==="Đồng phạm");
if(p.role==="Hung thủ")obj.partner=partner?.name||null;
if(p.role==="Đồng phạm"&&server.answer){obj.murderer=killer?.name;obj.answer=server.answer}
if(p.role==="Nhân chứng")obj.suspects=shuffle([killer?.name,partner?.name].filter(Boolean));
if(p.role==="Cảnh sát tha hóa"&&server.answer)obj.murderer=killer?.name;
}
if(server.phase==="ended")obj.reveal=server.people.map(q=>({name:q.name,role:q.role}));
return obj;
}
function broadcast(){
if(!server)return;
const pub=publicView();
for(const p of server.people){
if(p.conn&&p.conn.open)try{p.conn.send({type:"snapshot",public:pub,private:privateView(p),seat:p.id})}catch(_){}
}
renderHost();
}
function hostAction(action,arg){
if(!server)return;
const phase=server.phase;
if(action==="roleConfig"&&["lobby","cards"].includes(phase)){
 if(!["accomplice","witness","corrupt"].includes(arg.key))return;
 if(arg.key==="corrupt"&&server.capacity<10)return;
 chosenRoles[arg.key]=!!arg.value;
 if(!chosenRoles.accomplice)chosenRoles.witness=false;
 server.rolesConfig={...chosenRoles};server.special=chosenRoles.corrupt&&server.capacity>=10;
 broadcast();return;
}
if(action==="deal"&&phase==="lobby"){
if(server.people.length!==server.capacity-1){message("Cần đủ "+(server.capacity-1)+" điện thoại theo cấu hình phòng trước khi phát bài.");return;}
if(server.people.some(p=>!p.online)){message("Chờ tất cả người chơi kết nối.");return}
const deckM=shuffle(MEANS).map((label,i)=>({id:"M"+i,kind:"m",label}));
const deckC=shuffle(CLUES).map((label,i)=>({id:"C"+i,kind:"c",label}));
for(let i=0;i<server.people.length;i++)server.people[i].cards=[...deckM.slice(i*4,i*4+4),...deckC.slice(i*4,i*4+4)];
server.phase="cards";
}else if(action==="roles"&&phase==="cards"){
const roles=configuredRoles(server.capacity);
if(roles.length>server.people.length){message("Số vai đặc biệt vượt quá số người.");return;}
server.rolesConfig={...chosenRoles};server.special=chosenRoles.corrupt&&server.capacity>=10;
while(roles.length<server.people.length)roles.push("Điều tra viên");
shuffle(roles).forEach((role,i)=>{server.people[i].role=role;server.people[i].roleSeen=false;server.people[i].badge=true;});
server.murderer=server.people.find(p=>p.role==="Hung thủ").id;server.phase="roles";
}else if(action==="night"&&phase==="roles"){
if(!server.people.every(p=>p.roleSeen)){message("Cần tất cả người chơi xác nhận đã xem vai.");return}
server.phase="crime";
}else if(action==="investigate"&&phase==="crime"){
if(!server.answer){message("Hung thủ chưa chốt cặp thẻ bí mật.");return}
server.phase="scene";server.round=1;server.active=["cause","place",...shuffle(SCENES.filter(x=>!x[3]).map(x=>x[0])).slice(0,4)];
server.spare=shuffle(SCENES.filter(x=>!server.active.includes(x[0])).map(x=>x[0]));
server.markers={};server.replaced=true;server.vote=null;
}else if(action==="marker"&&phase==="scene"){
if(!server.active.includes(arg.id)||server.markers[arg.id]!==undefined)return;
const tile=sceneBy(arg.id);if(!tile||arg.index<0||arg.index>5)return;
server.markers[arg.id]=arg.index;
}else if(action==="discussion"&&phase==="scene"){
if(!server.active.every(id=>server.markers[id]!==undefined)){message("Hãy đặt đủ marker trên các bảng trước khi tranh luận.");return}
server.phase="discussion";
}else if(action==="next"&&phase==="discussion"){
if(server.round===3){server.phase="ended";server.winner="crime"}else{
 server.round++;server.phase="vote";
 const options=server.spare.slice(0,2);
 server.vote={choices:options,ballots:{}};
 if(options.length===1)finishVote();
}
}else if(action==="resolveVote"&&phase==="vote"&&server.vote){
 const votes=Object.keys(server.vote.ballots).length;
 if(votes===0){message("Chưa có phiếu nào để chốt.");return}
 finishVote();return;
}else if(action==="reversal"&&phase==="reversal"){
const p=server.people.find(q=>q.id===arg);
if(!p||["Hung thủ","Đồng phạm","Cảnh sát tha hóa"].includes(p.role))return;
server.winner=p.role==="Nhân chứng"?"crime":"investigation";server.phase="ended";
}else if(action==="reset"){for(const p of server.people){p.cards=[];p.role=null;p.roleSeen=false;p.badge=true;}Object.assign(server,{phase:"lobby",round:0,markers:{},active:[],spare:[],vote:null,answer:null,winner:null,accusations:[],replaced:false});}
else return;
broadcast();
}
function finishVote(){
 const vote=server.vote;if(!vote||!vote.choices.length)return;
 const counts=voteCounts();let best=counts[0];for(const x of counts.slice(1)){if(x.count>best.count)best=x}
 const chosen=best.id;server.active.push(chosen);server.spare=server.spare.filter(id=>id!==chosen);
 server.vote=null;server.phase="scene";server.replaced=true;
 broadcast();
}
function joinUrl(){const q=new URLSearchParams(location.search);q.set("room",room);return location.origin+location.pathname+"?"+q.toString();}
function hostConnectInfo(){const url=joinUrl();return '<div class="info"><b>Gửi đường dẫn cho người chơi</b><div class="sharelink"><input id="share" readonly value="'+html(url)+'"><button data-h="copy">Sao chép</button></div><p class="muted small">Mở link trên 3–11 điện thoại, điền tên rồi tham gia. Mã: <b>'+room+'</b>.</p></div>'}
function roleSettings(){
const c=server.rolesConfig||chosenRoles,cap=server.capacity;
return '<section class="section"><h3>Chọn vai trước khi chơi</h3><p class="muted">Quản trò là Pháp y; Hung thủ luôn có 1 người. Chọn thêm các vai phù hợp.</p>'+
'<label class="role-choice"><input data-role="accomplice" type="checkbox" '+(c.accomplice?'checked':'')+'> Đồng phạm</label>'+
'<label class="role-choice"><input data-role="witness" type="checkbox" '+(c.witness?'checked':'')+(c.accomplice?'':' disabled')+'> Nhân chứng</label>'+
'<label class="role-choice"><input data-role="corrupt" type="checkbox" '+(c.corrupt?'checked':'')+(cap<10?' disabled':'')+'> Cảnh sát tha hóa (10+ người)</label>'+
'<p class="muted small">Số Điều tra viên: '+Math.max(0,cap-1-configuredRoles(cap).length)+'</p></section>';
}
function renderHost(){
if(!server)return;
setScreen(phaseTitle(server.phase),"QUẢN TRÒ / PHÁP Y",server.phase==="lobby"?"Chờ người chơi vào phòng. Chia 8 thẻ cho từng điện thoại trước khi phát vai.":server.phase==="cards"?"Mỗi người đã nhận 8 thẻ công khai. Bước tiếp theo: phát vai bí mật.":server.phase==="roles"?"Người chơi tự xem thẻ vai trên điện thoại. Chờ tất cả xác nhận.":server.phase==="crime"?"Hung thủ chốt phương thức và vật chứng. Sau đó quản trò nhận được đáp án.":server.phase==="ended"?"Đã công bố kết quả vụ án.":"Vòng "+server.round+"/3 — bảng giám định chỉ do quản trò điều khiển.");
peopleSide(server.people,true);
const root=$("main");let x="";
if(server.phase==="lobby")x='<h3>Bước 1 · Kết nối người chơi</h3>'+hostConnectInfo()+roleSettings()+'<p><b>Đã kết nối '+server.people.filter(p=>p.online).length+'/'+(server.capacity-1)+' điện thoại</b>. Cần đủ số người theo cấu hình trước khi phát bài.</p><div class="actions"><button class="primary" data-h="deal">Phát 4 + 4 thẻ cho mỗi người</button></div>';
else if(server.phase==="cards")x='<h3>Bước 2 · Đã phát thẻ chứng cứ</h3><p class="muted">Bộ bài của tất cả người chơi đã được công khai.</p>'+board(true)+roleSettings()+'<div class="actions"><button class="primary" data-h="roles">Phát thẻ vai bí mật</button></div>';
else if(server.phase==="roles")x='<h3>Bước 3 · Phân vai bí mật</h3><p>'+server.people.filter(p=>p.roleSeen).length+'/'+server.people.length+' người đã xem và xác nhận vai.</p><p class="muted">Quản trò là <b>Giám định viên pháp y</b>, các vai còn lại được chia riêng tới điện thoại.</p><div class="actions"><button class="primary" data-h="night" '+(!server.people.every(p=>p.roleSeen)?"disabled":"")+'>Bước chọn hung thủ & đồng phạm</button></div>';
else if(server.phase==="crime"){
let killer=server.people.find(p=>p.id===server.murderer);let m=killer?.cards.find(c=>c.id===server.answer?.means),c=killer?.cards.find(c=>c.id===server.answer?.clue);
x='<h3>Bước 4 · Vụ án bí mật</h3><div class="info">'+(server.answer?'<b>Chỉ quản trò được biết:</b><p>Hung thủ: <b>'+html(killer.name)+'</b></p><p>Phương thức: <b>'+html(m?.label)+'</b> · Vật chứng: <b>'+html(c?.label)+'</b></p>':'Đang chờ Hung thủ xác nhận cặp thẻ trên điện thoại.')+'</div><div class="actions"><button data-h="investigate" class="primary" '+(!server.answer?"disabled":"")+'>Mở bảng giám định vòng 1</button></div>';
}
else if(server.phase==="vote"){
 const totals=voteCounts();
 x='<h3>Bình chọn bảng giám định vòng '+server.round+'</h3><p>Người chơi bỏ phiếu chọn thêm một bảng giám định mới. Các bảng cũ vẫn giữ nguyên.</p><div class="vote-grid">'+totals.map(t=>'<div class="vote-card"><h4>'+html(t.title)+'</h4><span class="pill">'+t.count+' phiếu</span></div>').join("")+'</div><div class="info">Đã có '+Object.keys(server.vote.ballots).length+'/'+server.people.length+' phiếu. Nếu hòa, lựa chọn đầu tiên được ưu tiên.</div><div class="actions"><button data-h="resolveVote" class="primary" '+(!Object.keys(server.vote.ballots).length?'disabled':'')+'>Chốt kết quả bình chọn</button></div>';
}
else if(["scene","discussion"].includes(server.phase)){
 x='<h3>Bảng giám định · Vòng '+server.round+'/3</h3>';
 if(server.phase==="scene"&&server.round>1)x+='<div class="info">Bảng mới được thêm qua bình chọn: vòng 2 có 7 bảng, vòng 3 có 8 bảng.</div>';
 x+='<div class="board-grid">'+server.active.map(id=>{const s=sceneBy(id);return '<div class="scene '+(s[3]?"fixed":"")+'"><h4>'+html(s[1])+'</h4>'+s[2].map((o,i)=>'<button data-h="marker" data-id="'+id+'" data-index="'+i+'" class="'+(server.markers[id]===i?"hit":"")+'" '+(server.phase!=="scene"||server.markers[id]!==undefined?"disabled":"")+'>'+html(o)+'</button>').join("")+'</div>'}).join("")+'</div>';
 if(server.phase==="scene")x+='<div class="actions"><button data-h="discussion" class="primary" '+(!server.active.every(id=>server.markers[id]!==undefined)?"disabled":"")+'>Bắt đầu tranh luận</button></div>';
 if(server.phase==="discussion")x+='<div class="info">Người chơi thảo luận và có thể giải án từ điện thoại bất cứ lúc nào. Quản trò không được xác nhận một phần đáp án.</div><div class="actions"><button data-h="next" class="primary">'+(server.round===3?"Kết thúc vòng cuối":'Bắt đầu vòng '+(server.round+1))+'</button></div>';
 x+='<section class="section"><h3>Vật chứng công khai</h3>'+board(false)+'</section>';
}
else if(server.phase==="reversal"){
 x='<h3>Phá án thành công – bước đảo ngược</h3><p>Phe hung thủ có <b>một lần</b> đoán danh tính Nhân chứng để giành chiến thắng.</p><p>Hung thủ và Đồng phạm thảo luận, sau đó quản trò chọn người họ chỉ định:</p><div class="selectrow">'+server.people.filter(p=>!["Hung thủ","Đồng phạm","Cảnh sát tha hóa"].includes(p.role)).map(p=>'<button data-h="reversal" data-id="'+p.id+'">'+html(p.name)+'</button>').join("")+'</div>';
}else if(server.phase==="ended"){
 x='<div class="result">'+(server.winner==="crime"?"PHE TỘI PHẠM THẮNG":"PHE ĐIỀU TRA THẮNG")+'</div>';
 x+='<h3>Công bố vai trò</h3>'+server.people.map(p=>'<div class="player"><b>'+html(p.name)+'</b><span class="pill">'+html(p.role)+'</span></div>').join("");
 const killer=server.people.find(p=>p.id===server.murderer),m=killer?.cards.find(c=>c.id===server.answer?.means),c=killer?.cards.find(c=>c.id===server.answer?.clue);
 x+='<div class="info"><b>Đáp án:</b> '+html(killer?.name)+' · '+html(m?.label)+' · '+html(c?.label)+'</div><div class="actions"><button data-h="reset" class="primary">Chơi lại cùng nhóm</button></div>';
}
root.innerHTML=x;
root.querySelectorAll("[data-h]").forEach(el=>el.onclick=()=>{
let action=el.dataset.h;
if(action==="copy"){copy(joinUrl());return}
if(action==="reversal")return hostAction("reversal",el.dataset.id);
if(action==="marker")return hostAction("marker",{id:el.dataset.id,index:Number(el.dataset.index)});
if(action==="resolveVote")return hostAction("resolveVote");
hostAction(action);
});
root.querySelectorAll("[data-role]").forEach(el=>el.onchange=()=>hostAction("roleConfig",{key:el.dataset.role,value:el.checked}));
root.querySelectorAll("[data-view]").forEach(el=>el.onclick=()=>{cardView=el.dataset.view;renderHost()});
}
function board(all){
const list=server.people;
return '<div class="tabs">'+list.map(p=>'<button data-view="'+p.id+'" class="'+((cardView||list[0]?.id)===p.id?"active":"")+'">'+html(p.name)+'</button>').join("")+'</div>'+(()=>{let p=list.find(q=>q.id===(cardView||list[0]?.id))||list[0];return p?'<div class="grid">'+p.cards.map(c=>card(c)).join("")+'</div>':""})();
}
function connectPlayer(){
if(typeof Peer==="undefined"){fail("Chưa tải thư viện WebRTC. Kiểm tra mạng rồi tải lại.");return}
const code=$("joinCode").value.toUpperCase().trim().replace(/[^A-Z0-9]/g,"");
const name=$("playerName").value.trim().slice(0,22);
if(code.length<5||!name){fail("Nhập đúng mã phòng và tên người chơi.");return}
room=code;isHost=false;
const storageKey="dlu-token-"+room;try{secretToken=localStorage.getItem(storageKey)||rnd();localStorage.setItem(storageKey,secretToken)}catch(_){secretToken=rnd()}
peer=new Peer();
peer.on("open",()=>startConnection(name));
peer.on("error",e=>{message("Không kết nối được: "+(e.type||e.message));$("banner").textContent="Kiểm tra mã phòng hoặc nhờ quản trò giữ tab mở."});
}
function startConnection(name){
connection=peer.connect(hostId(room),{reliable:true,serialization:"json"});
connection.on("open",()=>{show();setScreen("Đã kết nối","NGƯỜI CHƠI","Đang chờ dữ liệu từ quản trò.");connection.send({type:"hello",name,token:secretToken});});
connection.on("data",msg=>{
if(!msg||typeof msg!=="object")return;
if(msg.type==="error"){message(msg.message);return}
if(msg.type==="welcome"){self=msg.id;if(msg.token){secretToken=msg.token;try{localStorage.setItem("dlu-token-"+room,secretToken)}catch(_){}}return}
if(msg.type==="snapshot"){self=msg.seat;room=msg.public.room;renderPhone(msg.public,msg.private||{});return}
if(msg.type==="verdict")message(msg.correct?"Đã chọn đúng cặp chứng cứ!":"Pháp y: KHÔNG. Bạn đã mất huy hiệu.");
});
connection.on("close",()=>{$("banner").textContent="Mất kết nối với quản trò. Hãy tải lại trang và nhập lại mã phòng để trở về chỗ cũ.";message("Kết nối bị ngắt");});
connection.on("error",()=>message("Kết nối bị lỗi, hãy thử tải lại."));
}
function send(type,payload={}){if(!connection||!connection.open){message("Chưa kết nối với quản trò");return}connection.send(Object.assign({type},payload))}
function roleBlock(pr){
if(!pr.role)return "";
const icons={"Hung thủ":"✦","Đồng phạm":"♠","Nhân chứng":"◈","Cảnh sát tha hóa":"⚖","Điều tra viên":"◆"};
let extra="";
if(pr.partner)extra+='<p><b>Đồng phạm:</b> '+html(pr.partner)+'</p>';
if(pr.murderer)extra+='<p><b>Hung thủ:</b> '+html(pr.murderer)+'</p>';
if(pr.suspects)extra+='<p><b>Hai người phe tội phạm:</b> '+pr.suspects.map(html).join(" và ")+'</p>';
if(pr.answer)extra+='<p>Bạn đã được biết đáp án bí mật.</p>';
return '<div class="role '+(["Hung thủ","Đồng phạm","Cảnh sát tha hóa"].includes(pr.role)?"bad":"")+'"><div class="medallion">'+(icons[pr.role]||"◆")+'</div><h3>'+html(pr.role)+'</h3><p>'+html(pr.roleText)+'</p>'+extra+'</div>';
}
function publicOtherCards(pub,me){
const others=pub.people.filter(p=>p.id!==me.id);
const chosen=others.find(p=>p.id===selectedOther)||others[0];
return '<section class="section"><h3>Bộ bài công khai của người khác</h3><p class="muted">Mỗi người đều xem được 4 phương thức và 4 vật chứng của mọi người.</p><div class="tabs">'+others.map(p=>'<button data-view="'+p.id+'" class="'+(chosen?.id===p.id?'active':'')+'">'+html(p.name)+'</button>').join("")+'</div>'+(chosen?'<div class="grid">'+chosen.cards.map(c=>card(c)).join("")+'</div>':'')+'</section>';
}
function renderPhone(pub,pr){
const me=pub.people.find(p=>p.id===self);if(!me)return;
setScreen(phaseTitle(pub.phase),"ĐIỆN THOẠI · "+me.name,
 pub.phase==="lobby"?"Đợi quản trò phát thẻ.":pub.phase==="cards"?"Bạn đã nhận 4 vật chứng và 4 phương thức; đây là các thẻ công khai.":pub.phase==="roles"?"Vai trò chỉ hiển thị trên điện thoại của bạn, hãy xem rồi xác nhận.":pub.phase==="crime"?"Giai đoạn bí mật: chỉ nhận và thực hiện chức năng đúng vai của mình.":pub.phase==="ended"?"Hồ sơ đã khép lại.":"Vòng "+pub.round+"/3. Quan sát manh mối và tranh luận trực tiếp với nhóm.");
peopleSide(pub.people,false);const root=$("main");let x="";
if(pub.phase==="lobby")x='<h3>Chào '+html(me.name)+'</h3><div class="info">Bạn đã vào phòng. Đợi quản trò phát 8 lá chứng cứ.</div>';
else{
x='<div class="section"><h3>Bộ chứng cứ của bạn</h3><div class="grid">'+me.cards.map(c=>card(c)).join("")+'</div></div>';
if(pub.phase==="cards")x+='<div class="info">Đã phát đủ 8 thẻ. Bạn được quyền xem bộ bài của mọi người trước khi phát vai.</div>'+publicOtherCards(pub,me);
if(pub.phase==="roles"){
x+='<div class="section"><h3>Thẻ vai bí mật</h3>'+(me.roleSeen?'<div class="info">Đã xác nhận vai trò. Thẻ vẫn được giữ bí mật trên điện thoại.</div><button data-p="revealRole">Xem lại thẻ vai</button>':'<div class="info">Hãy chắc chắn không có người khác đang nhìn điện thoại của bạn.</div><button class="primary" data-p="seeRole">Lật thẻ vai của tôi</button>')+'</div>';
}
if(pub.phase==="vote"){
const voted=pub.vote?.counts||[];
const options=pub.vote?.choices||[];
x+='<section class="section"><h3>Bỏ phiếu chọn bảng giám định bổ sung · Vòng '+pub.round+'</h3><p>'+(pr.voteSubmitted?'Đã ghi nhận phiếu bầu của bạn. Đợi người chơi còn lại hoặc quản trò chốt phiếu.':'Chọn một bảng mới để thêm vào bàn. Mỗi người chỉ được bỏ một phiếu.')+'</p><div class="vote-grid">'+options.map(o=>'<div class="vote-card"><h4>'+html(o[1])+'</h4><p class="muted">'+(o[2]||[]).map(html).join(' · ')+'</p><button class="primary" data-vote="'+o[0]+'">Bỏ phiếu chọn bảng này</button></div>').join("")+'</div><div class="info">Đã bỏ phiếu: '+(pub.vote?.submitted||0)+'/'+(pub.vote?.total||0)+'</div></section>';
x+=publicOtherCards(pub,me);
}
if(pub.phase==="crime"){
if(pr.role==="Hung thủ"){
x+='<div class="section"><h3>Chọn vụ án bí mật</h3><p>Chọn một phương thức và một vật chứng <b>thuộc bộ bài của bạn</b>.</p><div class="grid">'+me.cards.map(c=>card(c,true,(c.id===selectedCrime.means||c.id===selectedCrime.clue),"choosecrime")).join("")+'</div><div class="actions"><button class="primary" data-p="sendCrime" '+(!selectedCrime.means||!selectedCrime.clue||pub.answered?"disabled":"")+'>'+(pub.answered?"Đã chốt đáp án":"Xác nhận cặp thẻ bí mật")+'</button></div>';
}else x+='<section class="section"><h3>Vai trò bí mật</h3>'+roleBlock(pr)+'<div class="info">'+(pub.answered?"Pháp y đang chuẩn bị manh mối.":"Chờ hung thủ chốt đáp án.")+'</div></section>';
}
if(["scene","discussion","reversal"].includes(pub.phase)){
x+='<section class="section"><h3>Manh mối pháp y</h3><div class="board-grid">'+pub.active.map(s=>'<div class="scene"><h4>'+html(s[1])+'</h4>'+s[2].map((v,i)=>'<button disabled class="'+(pub.markers[s[0]]===i?"hit":"")+'">'+html(v)+'</button>').join("")+'</div>').join("")+'</div></section>';
x+='<section class="section"><h3>Bộ bài công khai của người khác</h3><div class="tabs">'+pub.people.filter(p=>p.id!==self).map(p=>'<button data-view="'+p.id+'" class="'+(selectedOther===p.id?"active":"")+'">'+html(p.name)+'</button>').join("")+'</div>';
const other=pub.people.find(p=>p.id===selectedOther&&p.id!==self)||pub.people.find(p=>p.id!==self);
if(other)x+='<div class="grid">'+other.cards.map(c=>card(c)).join("")+'</div>';
x+='</section>';
if(["scene","discussion"].includes(pub.phase)&&me.badge){
x+='<section class="section"><h3>Đưa ra kết luận</h3><p class="muted">Một người được giải án một lần. Sai sẽ mất huy hiệu; đúng cả hai thẻ của hung thủ thì mở bước kết thúc.</p><button class="primary" data-p="accuse">Giải án chính thức</button></section>';
}else if(!me.badge)x+='<div class="info">Bạn đã dùng lượt giải án, nhưng vẫn có quyền tranh luận.</div>';
if(pub.phase==="reversal")x+='<div class="info"><b>Vụ án được giải đúng!</b> Quản trò đang thực hiện bước đoán Nhân chứng cuối cùng.</div>';
}
if(pub.phase==="ended"){
x+='<div class="result">'+(pub.winner==="crime"?"PHE TỘI PHẠM THẮNG":"PHE ĐIỀU TRA THẮNG")+'</div>';
x+='<h3>Các vai trò đã công bố</h3>'+(pr.reveal||[]).map(p=>'<div class="player"><b>'+html(p.name)+'</b><span class="pill">'+html(p.role)+'</span></div>').join("");
}
}
root.innerHTML=x;
root.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{selectedOther=b.dataset.view;renderPhone(pub,pr)});
root.querySelectorAll("[data-vote]").forEach(b=>b.onclick=()=>{const scene=b.dataset.vote;if(!pub.vote?.choices?.some(o=>o[0]===scene))return;promptModal("XÁC NHẬN PHIẾU BẦU",'<p>Bạn chọn bảng <b>'+html(pub.vote.choices.find(o=>o[0]===scene)[1])+'</b>. Phiếu sẽ được tính một lần.</p>',[["Hủy",closeModal],["Gửi phiếu",()=>{closeModal();send("vote",{scene});message("Đã gửi phiếu bầu")}, "primary"]])});
root.querySelectorAll("[data-action=choosecrime]").forEach(b=>b.onclick=()=>{const c=me.cards.find(x=>x.id===b.dataset.id);if(!c)return;if(c.kind==="m")selectedCrime.means=c.id;else selectedCrime.clue=c.id;renderPhone(pub,pr)});
root.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{
if(b.dataset.p==="revealRole"){promptModal("VAI TRÒ CỦA BẠN",roleBlock(pr),[["Đóng · che vai",closeModal,"primary"]]);return}
if(b.dataset.p==="seeRole"){promptModal("VAI TRÒ CỦA BẠN",roleBlock(pr),[["Đã ghi nhớ vai · che lại",()=>{closeModal();send("seen")}, "primary"]]);return}
if(b.dataset.p==="sendCrime"){promptModal("Chốt đáp án bí mật","<p>Đáp án sẽ gửi riêng cho pháp y và đồng phạm. Không thể thay đổi sau khi chốt.</p>",[["Hủy",closeModal],["Chốt đáp án",()=>{closeModal();send("pick",{means:selectedCrime.means,clue:selectedCrime.clue});message("Đã gửi đáp án")}, "primary"]]);return}
if(b.dataset.p==="accuse")openAccusation(pub,me);
});
}
function openAccusation(pub,me){
const people=pub.people.filter(p=>p.id!==me.id);let id=people[0]?.id,means="",clue="";
function draw(){
const p=pub.people.find(q=>q.id===id);if(!p)return;
$("modalTitle").textContent="GIẢI ÁN CHÍNH THỨC";
$("modalBody").innerHTML='<p>Chọn người bị nghi, 1 phương thức và 1 vật chứng trong bộ bài của người đó.</p><label>Người bị nghi</label><div class="tabs">'+people.map(q=>'<button data-a="person" data-id="'+q.id+'" class="'+(id===q.id?"active":"")+'">'+html(q.name)+'</button>').join("")+'</div><h4>Phương thức gây án</h4><div class="grid">'+p.cards.filter(c=>c.kind==="m").map(c=>card(c,true,c.id===means,"means")).join("")+'</div><h4 style="margin-top:12px">Vật chứng then chốt</h4><div class="grid">'+p.cards.filter(c=>c.kind==="c").map(c=>card(c,true,c.id===clue,"clue")).join("")+'</div>';
$("modalActions").replaceChildren();
const cancel=document.createElement("button");cancel.textContent="Đóng";cancel.onclick=closeModal;
const confirm=document.createElement("button");confirm.textContent="Tuyên bố giải án";confirm.className="primary";confirm.disabled=!(means&&clue);
confirm.onclick=()=>promptModal("Xác nhận lời giải","<p>Bạn chỉ có duy nhất một lần giải án. Nếu sai sẽ mất huy hiệu.</p>",[["Quay lại",draw],["Xác nhận",()=>{closeModal();send("accuse",{target:id,means,clue})},"primary"]]);
$("modalActions").append(cancel,confirm);
$("modalBody").querySelectorAll('[data-a="person"],[data-action="means"],[data-action="clue"]').forEach(el=>el.onclick=e=>{e.preventDefault();e.stopPropagation();const action=el.dataset.a||el.dataset.action;if(action==="person"){id=el.dataset.id;means="";clue=""}else if(action==="means"){means=el.dataset.id}else if(action==="clue"){clue=el.dataset.id}draw()});
}
$("modal").hidden=false;draw();
}
document.addEventListener("click",e=>{const tile=e.target.closest('.card[data-action="inspect"]');if(!tile)return;const name=tile.dataset.label||"";const type=tile.dataset.kind==="c"?"clue":"means";const art=window.DanhLuaVector?window.DanhLuaVector(name,type):"";promptModal(type==="clue"?"VẬT CHỨNG":"PHƯƠNG THỨC GÂY ÁN",'<div class="dl-enlarged"><div class="dl-enlarged-art">'+art+'</div><h3>'+html(name)+'</h3></div>',[["Đóng thẻ",closeModal,"primary"]]);});
$("create").onclick=createRoom;$("join").onclick=connectPlayer;
$("special").onchange=()=>{if(Number($("capacity").value)<10){$("special").checked=false;$("special").disabled=true}};
$("capacity").onchange=()=>{const eligible=Number($("capacity").value)>=10;$("special").disabled=!eligible;$("special").checked=eligible};
$("capacity").dispatchEvent(new Event("change"));
const params=new URLSearchParams(location.search);if(params.has("room")){$("joinCode").value=(params.get("room")||"").toUpperCase();$("playerName").focus()}
$("help").onclick=()=>promptModal("HƯỚNG DẪN ĐÁNH LỪA ONLINE",'<ol class="phase-list"><li>Quản trò tạo phòng và mời mỗi người tham gia bằng điện thoại riêng.</li><li>Quản trò chia <b>4 thẻ Means + 4 thẻ Clue</b> công khai cho từng người.</li><li>Quản trò chọn các vai trước khi phát vai bí mật. Người chơi xem riêng và xác nhận.</li><li>Hung thủ chọn cặp thẻ của mình; Đồng phạm biết đáp án, Nhân chứng biết hai kẻ thuộc phe tội phạm.</li><li>Vòng 1 có 6 bảng giám định; vòng 2 và 3 người chơi bỏ phiếu chọn thêm một bảng mới, tạo thành 7 và 8 bảng. Quản trò đặt marker cho bảng mới.</li><li>Người chơi có một lượt giải án: chọn đúng một phương thức và một vật chứng cùng thuộc bộ của hung thủ.</li><li>Nếu giải đúng, phe tội phạm có cơ hội đoán Nhân chứng để đảo ngược kết quả.</li></ol><p><b>Cảnh sát tha hóa (10+ người):</b> Vai trò tùy chỉnh thuộc phe tội phạm, biết danh tính hung thủ nhưng không biết cặp thẻ, không có quyền thay chứng cứ.</p><p><b>Lưu ý kỹ thuật:</b> kết nối PeerJS Cloud là thử nghiệm; quản trò phải giữ tab mở. Nếu mạng chặn WebRTC, thiết bị có thể không kết nối.</p>',[["Đã hiểu",closeModal,"primary"]]);
})();
