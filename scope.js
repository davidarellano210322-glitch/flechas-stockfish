(()=>{globalThis.sfScope=raw=>{
 try{
  const u=new URL(raw);
  if(u.username||u.password)return null;
  const path=u.pathname.replace(/\/$/,'')||'/';
  if(u.protocol==='https:'&&(u.hostname==='chess.com'||u.hostname.endsWith('.chess.com'))){
   if(path==='/play/computer'||path.startsWith('/play/computer/'))return 'chess-bots';
   if(path==='/analysis'||path.startsWith('/analysis/'))return 'chess-analysis';
   if(path.startsWith('/game/')||path.startsWith('/play/')||path.startsWith('/puzzles'))return 'chess-online';
   return 'chess-online';
  }
  if(u.protocol==='https:'&&(u.hostname==='lichess.org'||u.hostname.endsWith('.lichess.org'))){
   if(path==='/analysis'||path.startsWith('/analysis/'))return 'lichess-analysis';
   return 'lichess-online';
  }
  if(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname))return 'loopback-practice';
  return null;
 }catch{return null;}
};})();
