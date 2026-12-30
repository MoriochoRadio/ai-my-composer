// 소리 공방: 드럼, 베이스, 신스, 건반을 전부 계산으로 만들고 섞는 커널입니다. 녹음된 소리는 하나도 쓰지 않습니다.
// tools/build-kernel.sh 가 WebAssembly 로 바꿔 src/kernel.js 에 담습니다.
typedef float f32; typedef unsigned u32; typedef int i32;
#define EX(n) __attribute__((export_name(#n)))
#define SR 44100.0f
#define ISR (1.0f/44100.0f)
#define BL 64
#define NT 16
#define NP 72
#define NV 112
#define PI 3.14159265f
#define TAU 6.2831853f
#define IN static inline __attribute__((always_inline))
void *memset(void *d, int c, unsigned long n){ char *p=d; while(n--) *p++=c; return d; }
void *memcpy(void *d, const void *s, unsigned long n){ char *p=d; const char *q=s; while(n--) *p++=*q++; return d; }
IN f32 clampf(f32 x,f32 a,f32 b){ return x<a?a:x>b?b:x; }
IN f32 absf(f32 x){ return __builtin_fabsf(x); }
IN f32 floorF(f32 x){ return __builtin_floorf(x); }
IN f32 sqrtF(f32 x){ return __builtin_sqrtf(x); }
// 2^x
IN f32 exp2F(f32 x){ x=clampf(x,-60,60); f32 i=floorF(x), f=x-i; union{i32 i;f32 f;}u; u.i=((i32)i+127)<<23;
  return u.f*(1.0f+f*(0.69315308f+f*(0.24015361f+f*(0.05582632f+f*(0.00898934f+f*0.00187758f))))); }
IN f32 expF(f32 x){ return exp2F(x*1.44269504f); }
IN f32 log2F(f32 x){ union{f32 f;i32 i;}u; u.f=x<1e-30f?1e-30f:x; i32 e=((u.i>>23)&255)-127; u.i=(u.i&0x7fffff)|0x3f800000; f32 m=u.f, y=(m-1)/(m+1), y2=y*y;
  return e+2.88539008f*y*(1+y2*(0.33333333f+y2*(0.2f+y2*(0.14285714f+y2*0.11111111f)))); }
// sin(2 pi x), x 아무 값
IN f32 sinT(f32 x){ x-=floorF(x+0.5f); f32 s=x*(8.0f-16.0f*absf(x)); return s*(0.775f+0.225f*absf(s)); }
IN f32 sinP(f32 x){ // 더 정확한 것 (순음용)
  x-=floorF(x+0.5f); if(x>0.25f) x=0.5f-x; else if(x<-0.25f) x=-0.5f-x; f32 a=x*TAU,b=a*a; return a*(1+b*(-0.16666667f+b*(0.0083333310f+b*(-0.00019840874f+b*2.7525562e-6f)))); }
IN f32 tanF(f32 x){ f32 y=x*(1.0f/TAU); return sinP(y)/sinP(y+0.25f); }
IN f32 tanhF(f32 x){ if(x>4.5f) return 1; if(x<-4.5f) return -1; f32 e=expF(2*x); return (e-1)/(e+1); }
IN f32 softF(f32 x){ x=clampf(x,-3,3); f32 y=x*x; return x*(27+y)/(27+9*y); }
IN f32 db(f32 d){ return exp2F(d*0.16609640f); }
IN f32 mtof(f32 m){ return 440.0f*exp2F((m-69)*(1.0f/12)); }
typedef f32 v4 __attribute__((vector_size(16))); typedef i32 i4 __attribute__((vector_size(16)));
IN v4 v1(f32 x){ return (v4){x,x,x,x}; } IN v4 sel(i4 m,v4 a,v4 b){ return (v4)(((i4)a&m)|((i4)b&~m)); }
IN v4 vabs(v4 x){ return (v4)((i4)x&(i4){0x7fffffff,0x7fffffff,0x7fffffff,0x7fffffff}); }
IN v4 vfl(v4 x){ return (v4)__builtin_wasm_floor_f32x4(x); } IN v4 vmin(v4 a,v4 b){ return __builtin_wasm_pmin_f32x4(a,b); } IN v4 vmax(v4 a,v4 b){ return __builtin_wasm_pmax_f32x4(a,b); }
IN v4 vexp2(v4 x){ x=vmax(vmin(x,v1(60)),v1(-60)); v4 i=vfl(x), f=x-i; i4 e=(__builtin_wasm_trunc_saturate_s_i32x4_f32x4(i)+127)<<23; return (v4)e*(1.0f+f*(0.69315308f+f*(0.24015361f+f*(0.05582632f+f*(0.00898934f+f*0.00187758f))))); }
IN v4 vlog2(v4 x){ i4 u=(i4)x; i4 e=((u>>23)&255)-127; v4 m=(v4)((u&0x7fffff)|0x3f800000), y=(m-1)/(m+1), y2=y*y; return __builtin_convertvector(e,v4)+2.88539008f*y*(1+y2*(0.33333333f+y2*(0.2f+y2*(0.14285714f+y2*0.11111111f)))); }
IN v4 vsoft(v4 x){ x=vmax(vmin(x,v1(3)),v1(-3)); v4 y=x*x; return x*(27+y)/(27+9*y); }
IN v4 vtanh(v4 x){ x=vmax(vmin(x,v1(4.5f)),v1(-4.5f)); v4 e=vexp2(x*2.88539008f); return (e-1)/(e+1); }
IN v4 vsin(v4 x){ x-=vfl(x+0.5f); x=sel(x>0.25f,0.5f-x,x); x=sel(x<-0.25f,-0.5f-x,x); v4 a=x*TAU,b=a*a; return a*(1+b*(-0.16666667f+b*(0.0083333310f+b*(-0.00019840874f+b*2.7525562e-6f)))); }
static u32 rs=12345; IN u32 ru(void){ rs^=rs<<13; rs^=rs>>17; rs^=rs<<5; return rs; }
IN f32 rnd(void){ return (ru()&0xffffff)*(1.0f/16777216.0f); }
IN f32 nz(void){ return (i32)ru()*(1.0f/2147483648.0f); }

// ---- 파라미터 ----
enum { KIND,GAIN,PAN,FREE0,RVA,RVB,DLY,DUCK, HP,LP,LPQ,DRIVE,DRMIX,BITS,SRDIV,CHOR, WOW,TREM,TREMR,PKF,PKG,PKQ,FORM,BIAS, V0 };
enum { SHAPE=V0,PW,UNI,DET,SPR,SUBL,NOIS,O2S,O2L,CUT,RES,FENV,FA,FD,FS,A,D,S,R,VIB,VIBR,LFOC,LFOR,KEYT,GLIDE,VCUT,PWM,POLES };
enum { FR1=V0,FI1,FD1,FR2,FI2,FD2,FVEL,FDET, FMA,FMD,FMS,FMR,FCR };
enum { MPRE=V0,MBRT,MDEC,MDET,MHAM };
enum { KF=V0,KSW,KST,KDEC,KCLK,KDRV, SNT,SNN,SND,SNB,SNG, CLD,CLB, HTU,HNO,HCD,HOD,HBR, PTU,PDE, KHLD, RDE };
enum { BDEC=V0,BSW,BGL,BREL,BHARM };
enum { CDEC=V0,CRAT,CBP,CATT };
enum { XDUTY=V0,XDEC,XSUS,XVIB,XARPR,XREL,XSLD };
enum { TXK=V0,TXD,TXB };
enum { K_SUB,K_FM,K_MOD,K_DRUM,K_808,K_BELL,K_CHIP,K_TEX };
static f32 P[NT][NP], PT[NT][NP]; static i32 PN[NT][NP]; // 값, 목표, 남은 블록
EX(params) f32* params(void){ return &P[0][0]; }

typedef struct { f32 a,b; } S2;
typedef struct { i32 on,t,kind,id,age,gate,start,rel; f32 pitch,vel,cur,tgt; f32 pad0[4]; f32 ph[8] __attribute__((aligned(16))),inc[8],pl[8] __attribute__((aligned(16))),pr[8]; f32 sph,o2ph,env,fenv; i32 st,fst; v4 ld[4]; f32 l1,l2,l3,l4,r1,r2,r3,r4; f32 lfo,vph; f32 k[24]; f32 m[128]; i32 n; f32 e1,e2,e3; f32 a1,a2,a3,a4,a5; f32 dur; f32 x1[4]; } Voice;
static Voice V[NV];
// ---- 사건 ----
#define NE 60000
static f32 EV[NE][6]; // 시작(샘플), 길이(샘플), 트랙, 음높이, 세기, 추가값
static i32 nev, iev; EX(events) f32* events(void){ return &EV[0][0]; } EX(set_events) void set_events(i32 n){ nev=n; iev=0; }
#define NA 8000
static f32 AU[NA][5]; static i32 nau,iau; EX(autos) f32* autos(void){ return &AU[0][0]; } EX(set_autos) void set_autos(i32 n){ nau=n; iau=0; }
// 마스터 값: 0 박자길이(샘플) 1 딜레이L(박) 2 딜레이R 3 되먹임 4 딜레이LP 5 방잔향 6 방어둡기 7 홀잔향 8 홀어둡기 9 덕킹길이(박) 10 글루 11 포화 12 저음EQ 13 고음EQ 14 전체LP 15 전체wow 16 폭 17 홀프리딜레이ms 18 중저음EQ 19 카세트 히스 20 잔향 덕킹 21 또렷함EQ
static f32 M[32]; EX(master) f32* master(void){ return M; }
static f32 OL[4096],OR[4096]; EX(outl) f32* outl(void){ return OL; } EX(outr) f32* outr(void){ return OR; }
static i32 now, solo; static i32 duckAt; static f32 duckV;
static f32 MET[NT][1024]; static f32 metA[NT]; static i32 metN, metC; EX(meter) f32* meter(void){ return &MET[0][0]; } EX(meter_n) i32 meter_n(void){ return metN; }
typedef struct { f32 a1,a2,a3,a4,b0,b1,b2,z1,z2; } BQ;
static v4 KZ[NT][4];

// ---- 필터 ----
IN void svf(f32 *s, f32 g, f32 k, f32 x, f32 *lp, f32 *bp, f32 *hp){ f32 a1=1/(1+g*(g+k)), a2=g*a1, a3=g*a2, v3=x-s[1], v1=a1*s[0]+a2*v3, v2=s[1]+a2*s[0]+a3*v3; s[0]=2*v1-s[0]; s[1]=2*v2-s[1]; *lp=v2; *bp=v1; *hp=x-k*v1-v2; }
IN f32 gcoef(f32 f){ return tanF(PI*clampf(f,12,19000)*ISR); }
typedef struct { f32 x1,F1; } AD; // 겹침 잡음을 줄인 찌그러뜨리기
IN f32 lncosh(f32 x){ f32 a=absf(x); return a+0.69314718f*(log2F(1+exp2F(-2.88539008f*a))-1); }
IN f32 adTanh(AD *a, f32 x){ f32 F=lncosh(x), d=x-a->x1, y; if(absf(d)<0.004f) y=tanhF(0.5f*(x+a->x1)); else y=(F-a->F1)/d; a->x1=x; a->F1=F; return y; }

// ---- 트랙 효과 상태 ----
#define CHN 4096
typedef struct { v4 hp[2],lp[2],pk[2],fm[4][2],adx,adF,dcv; f32 ch[2],cc; f32 dl[2][CHN]; i32 w; f32 lph,wph,wn,wn2,tph; i32 quiet; } Fx;
IN void vsvf(v4 *s, f32 g, f32 k, v4 x, v4 *lp, v4 *bp, v4 *hp){ f32 a1=1/(1+g*(g+k)), a2=g*a1, a3=g*a2; v4 v3=x-s[1], v1_=a1*s[0]+a2*v3, v2=s[1]+a2*s[0]+a3*v3; s[0]=2*v1_-s[0]; s[1]=2*v2-s[1]; *lp=v2; *bp=v1_; *hp=x-k*v1_-v2; }
IN v4 vlncosh(v4 x){ v4 a=vabs(x); return a+0.69314718f*(vlog2(1+vexp2(-2.88539008f*a))-1); }
static Fx F[NT];
// ---- 잔향, 딜레이 ----
#define DLN (1<<17)
static f32 DB[2][DLN]; static i32 dw; static f32 dlp[2],dhp[2],dph;
#define RL 8
#define RN 8192
typedef struct { v4 lpv[2],hpv[2],gv[2]; f32 md[RL]; f32 d[RN][RL]; i32 w; i32 len[RL]; f32 ap[2][4][1200]; i32 aw; f32 damp; f32 mph; f32 pre[2][8192]; i32 pw,plen; } Rev;
static Rev RA,RB; static const i32 APL[2][4]={{142,379,107,277},{151,367,113,263}};
static void revInit(Rev*r,f32 size,f32 t60,f32 dampHz,f32 pre){ static const i32 base[RL]={1433,1601,1867,2053,2251,2399,2617,2797};
  memset(r,0,sizeof(Rev)); for(i32 i=0;i<RL;i++){ r->len[i]=(i32)(base[i]*size); if(r->len[i]>RN-64) r->len[i]=RN-64; ((f32*)r->gv)[i]=exp2F(-9.9657843f*r->len[i]*ISR/(t60<0.05f?0.05f:t60)); }
  r->damp=1-expF(-TAU*clampf(dampHz,300,18000)*ISR); r->plen=(i32)clampf(pre*0.001f*SR,1,8000); }
static void rev(Rev*r,const f32*il,const f32*ir,f32*ol,f32*or){ f32 m0[RL],dm[RL]; r->mph+=0.55f*ISR*BL; if(r->mph>1000) r->mph-=1000; for(i32 i=0;i<RL;i++){ m0[i]=r->md[i]; f32 tg=(i&1)?6.0f*sinT(r->mph*(1+i*0.17f)+i*0.13f)+7:0; dm[i]=(tg-m0[i])*(1.0f/BL); }
  for(i32 n=0;n<BL;n++){ f32 in[2]={il[n],ir[n]};
    r->pre[0][r->pw]=in[0]; r->pre[1][r->pw]=in[1]; i32 pr=(r->pw-r->plen)&8191; in[0]=r->pre[0][pr]; in[1]=r->pre[1][pr]; r->pw=(r->pw+1)&8191;
    for(i32 c=0;c<2;c++) for(i32 k=0;k<4;k++){ i32 rd=r->aw-APL[c][k]; if(rd<0) rd+=1200; f32 z=r->ap[c][k][rd], y=z-0.62f*in[c]; r->ap[c][k][r->aw]=in[c]+0.62f*y; in[c]=y; }
    if(++r->aw>=1200) r->aw=0;
    f32 xs[RL] __attribute__((aligned(16))); for(i32 i=0;i<RL;i++){ if(i&1){ m0[i]+=dm[i]; f32 p=r->w-r->len[i]+m0[i]; i32 ip=(i32)p-(p<0); f32 fr=p-ip; xs[i]=r->d[ip&(RN-1)][i]*(1-fr)+r->d[(ip+1)&(RN-1)][i]*fr; } else xs[i]=r->d[(r->w-r->len[i])&(RN-1)][i]; }
    v4 sm=v1(0), S[2]; for(i32 q=0;q<2;q++){ v4 x=((v4*)xs)[q]; r->lpv[q]+=r->damp*(x-r->lpv[q]); x=r->lpv[q]; r->hpv[q]+=0.0035f*(x-r->hpv[q]); x=(x-r->hpv[q])*r->gv[q]; S[q]=x; sm+=x; }
    f32 sum=(sm[0]+sm[1]+sm[2]+sm[3])*(2.0f/RL); v4 iv=(v4){in[0]*0.5f,in[1]*0.5f,-in[0]*0.5f,-in[1]*0.5f}-sum; v4*d=(v4*)r->d[r->w]; d[0]=S[0]+iv; d[1]=S[1]+iv; f32*s=(f32*)S;
    ol[n]=(s[0]-s[2]+s[4]-s[6])*0.6f+s[1]*0.2f; or[n]=(s[1]-s[3]+s[5]-s[7])*0.6f+s[0]*0.2f; r->w=(r->w+1)&(RN-1); } for(i32 i=0;i<RL;i++) r->md[i]=m0[i]; }

static f32 tl[BL],tr[BL], ml[BL],mr[BL], al[BL],ar[BL], bl[BL],br[BL], el[BL],er[BL], du[BL];
static f32 gc=1, wowb[2][2048]; static i32 wowW; static f32 wowP,wowN,wowN2; static f32 mz[24];

EX(reset) void reset(u32 seed){ rs=seed|1; for(i32 i=0;i<8;i++) ru(); memset(V,0,sizeof V); memset(F,0,sizeof F); memset(DB,0,sizeof DB); memset(P,0,sizeof P); memset(PN,0,sizeof PN); memset(MET,0,sizeof MET); memset(metA,0,sizeof metA); memset(KZ,0,sizeof KZ); memset(mz,0,sizeof mz); memset(wowb,0,sizeof wowb); memset(dlp,0,sizeof dlp); memset(dhp,0,sizeof dhp);
  now=0; nev=iev=nau=iau=0; metN=metC=0; duckAt=-1000000; duckV=0; dw=0; gc=1; solo=-1; wowP=wowN=wowN2=0; wowW=0; dph=0; }
EX(begin) void begin(i32 so){ solo=so; revInit(&RA,0.62f,M[5],M[6],6); revInit(&RB,1.75f,M[7],M[8],M[17]); }

// ---- 목소리 시작 ----
IN f32 dcoef(f32 sec){ f32 y=6.9077553f*ISR/(sec<0.0005f?0.0005f:sec); return 1-y*(1-y*(0.5f-y*(1.0f/6))); } // sec 초에 60dB 줄어듦
static Voice* grab(i32 t){ Voice*b=0; i32 best=-1; for(i32 i=0;i<NV;i++){ if(!V[i].on) return &V[i]; i32 s=V[i].age+(V[i].rel?10000000:0); if(s>best){best=s;b=&V[i];} } return b; }
static void modalInit(Voice*v,f32*p){ // 때리거나 튕기는 소리: 부분음마다 따로 줄어드는 공명기
  f32 f0=mtof(v->pitch), br=p[MBRT]*(0.55f+0.75f*v->vel), dec=p[MDEC]; i32 pre=(i32)p[MPRE], n=0; f32 det=p[MDET];
  static const f32 RAT[6][10]={{0},{0},{1,2.76f,5.40f,8.93f,13.3f,0},{1,3.93f,9.5f,10.2f,17,0},{1,2.0f,3.01f,4.17f,5.43f,6.79f,8.21f,0},{1,2.0f,2.99f,4.02f,5.93f,8.1f,0}};
  f32 total=0; i32 maxn=pre<2?18:8;
  for(i32 h=0;h<maxn&&n<30;h++){ f32 r,a,t; 
    if(pre==0){ r=(h+1)*sqrtF(1+0.00035f*(h+1)*(h+1)); a=absf(sinT((h+1)*0.5f*0.121f))*expF(-(h)*(0.78f-0.55f*clampf(br,0,1.2f)))*(h?1:1.15f); t=(7.0f*exp2F(-(v->pitch-48)*0.045f))/(1+0.32f*h); }
    else if(pre==1){ r=(h+1)*(1+0.00006f*(h+1)*(h+1)); a=absf(sinT((h+1)*0.5f*0.23f))/(1+h*(1.5f-1.1f*clampf(br,0,1.2f))); t=(3.2f*exp2F(-(v->pitch-52)*0.04f))/(1+0.45f*h); }
    else { r=RAT[pre][h]; if(r<=0) break; a=expF(-h*(1.5f-1.0f*clampf(br,0,1.2f)))*(pre==2&&h==1?0.7f:1); t=(pre==2?1.6f:pre==3?0.7f:pre==4?3.0f:2.6f)*exp2F(-(v->pitch-72)*0.03f)/(1+h*1.4f); }
    f32 f=f0*r; if(f>13000) break; t*=dec; i32 two=(pre<2&&h<6)?2:1;
    for(i32 q=0;q<two;q++){ f32 ff=f*(1+(q?1:-1)*(two>1?det*0.00035f*(1+0.3f*h):0)); f32 c=dcoef(t*(q?1.5f:1)); f32 w=ff*ISR; f32 *m=&v->m[n*4]; f32 am=a*(q?0.45f:1); f32 ph=pre==0?0.02f*h:0; m[0]=am*sinP(ph); m[1]=am*sinP(ph+0.25f); f32 co=sinP(w+0.25f), si=sinP(w), nr=1/sqrtF(co*co+si*si); m[2]=c*co*nr; m[3]=c*si*nr; n++; total+=am; } }
  v->n=n; f32 g=0.9f/(total<0.3f?0.3f:sqrtF(total)); for(i32 i=0;i<n;i++){ v->m[i*4]*=g; v->m[i*4+1]*=g; } v->k[0]=p[MHAM]; v->k[1]=dcoef(0.035f); v->e1=1; v->k[2]=dcoef(pre==0?0.35f:0.25f); v->e2=1; v->k[3]=pre==0?gcoef(420+900*br):gcoef(1500+2500*br);
  f32 pn=clampf((v->pitch-66)*0.03f,-0.5f,0.5f); v->pl[0]=1-pn; v->pr[0]=1+pn; }
static void noteOn(i32 t,f32 pitch,f32 vel,i32 dur,f32 ex,i32 off){ f32*p=P[t]; i32 k=(i32)p[KIND]; Voice*v=0; i32 id=(i32)pitch;
  if((k==K_SUB&&p[GLIDE]>0)||k==K_808||k==K_BELL||k==K_CHIP&&p[XSLD]>0){ // 한 음씩만 나는 소리: 앞 음을 이어받음
    for(i32 i=0;i<NV;i++) if(V[i].on&&V[i].t==t&&!V[i].rel){ if(k==K_BELL){ V[i].rel=1; V[i].gate=0; continue; } v=&V[i]; }
    if(v&&(k==K_SUB||(k==K_808&&ex>0))&&v->gate>-200){ v->tgt=pitch; v->pitch=pitch; v->gate=dur; v->vel=vel; if(k==K_SUB){ v->fst=0; } return; }
    if(v&&k==K_808){ v->rel=1; v->k[5]=dcoef(0.02f); v=0; }
  }
  if(k==K_DRUM&&(id==3||id==4)) for(i32 i=0;i<NV;i++) if(V[i].on&&V[i].t==t&&V[i].id==4){ V[i].k[2]=dcoef(0.03f); }
  if(k==K_DRUM&&id==0){ duckAt=now+off; duckV=vel; for(i32 i=0;i<NV;i++) if(V[i].on&&V[i].t==t&&V[i].id==0) V[i].k[2]=dcoef(0.01f); }
  v=grab(t); memset(v,0,sizeof(Voice)); v->on=1; v->t=t; v->kind=k; v->id=id; v->pitch=v->tgt=v->cur=pitch; v->vel=vel; v->gate=dur; v->start=off; v->dur=dur;
  if(k==K_SUB){ i32 u=(i32)clampf(p[UNI],1,7); v->n=u; for(i32 i=0;i<u;i++){ v->ph[i]=rnd(); f32 x=u>1?(2.0f*i/(u-1)-1):0; v->inc[i]=x*p[DET]*(1+0.15f*nz()); f32 pn=x*p[SPR]*((i&1)?1:-1); if(u==2) pn=x*p[SPR]; v->pl[i]=sqrtF(0.5f*(1-pn)); v->pr[i]=sqrtF(0.5f*(1+pn)); } if(p[GLIDE]>0&&u==1) v->ph[0]=0; v->lfo=rnd(); v->vph=rnd(); v->k[0]=nz()*0.03f; }
  else if(k==K_FM){ v->e1=v->e2=1; v->vph=rnd(); }
  else if(k==K_MOD) modalInit(v,p);
  else if(k==K_808){ v->k[0]=dcoef(p[BDEC]); v->k[1]=dcoef(0.07f); v->e1=1; v->e2=1; v->k[5]=dcoef(p[BREL]); v->env=0; }
  else if(k==K_BELL){ v->k[0]=dcoef(p[CDEC]); v->k[1]=dcoef(0.05f); v->e1=v->e2=1; v->k[5]=dcoef(0.05f); }
  else if(k==K_CHIP){ v->env=0; v->e1=1; v->m[0]=ex; v->k[7]=rnd(); v->n=1; }
  else if(k==K_TEX){ v->e1=0; }
  else if(k==K_DRUM){ f32 tw=1+0.012f*nz(); v->k[23]=tw; v->k[22]=0.08f+0.3f*nz(); v->e1=v->e2=v->e3=1; for(i32 i=0;i<8;i++) v->ph[i]=rnd();
    switch(id){ case 0: v->k[0]=dcoef(p[KST]*0.16f+0.006f); v->k[1]=dcoef(p[KST]); v->k[2]=dcoef(p[KDEC]); v->ph[0]=0; break;
      case 1: v->k[0]=dcoef(0.05f); v->k[1]=dcoef(p[SND]*0.75f); v->k[2]=dcoef(p[SND]); v->ph[0]=v->ph[1]=0; break;
      case 2: v->k[2]=dcoef(p[CLD]); break;
      case 3: v->k[2]=dcoef(p[HCD]*(0.8f+0.4f*rnd())); break; case 4: v->k[2]=dcoef(p[HOD]); break;
      case 5: v->k[2]=dcoef(0.09f); v->ph[0]=v->ph[1]=0; break;
      case 6: case 7: v->k[2]=dcoef(p[PDE]*(id==6?1.7f:0.6f)); v->k[1]=dcoef(0.12f); v->ph[0]=0; break;
      case 8: v->k[2]=dcoef(0.13f); break; case 9: v->k[2]=dcoef(p[RDE]); break; case 10: v->k[2]=dcoef(2.6f); break;
      case 12: v->k[2]=dcoef(1.7f); v->ph[0]=0; break; case 13: v->k[2]=dcoef(0.12f); break; default: v->k[2]=dcoef(0.2f); } } }

// ---- 목소리 계산 ----
IN f32 blep(f32 t,f32 dt){ if(t<dt){ t/=dt; return t+t-t*t-1; } if(t>1-dt){ t=(t-1)/dt; return t*t+t+t+1; } return 0; }
IN i32 adsr(f32*e,i32*st,i32 gate,f32 ai,f32 dc,f32 s,f32 rc){ if(gate<=0){ *e*=rc; return *e<0.00008f; } if(*st==0){ *e+=ai*(1.25f-*e); if(*e>=1){*e=1;*st=1;} } else *e=s+(*e-s)*dc; return 0; }
IN v4 vblep(v4 t,v4 dt,v4 r){ v4 a=t*r, b=(t-1)*r; return (v4)((i4)(a+a-a*a-1)&(t<dt))+(v4)((i4)(b*b+b+b+1)&(t>1-dt)); }
static void vSub(Voice*v,f32*p){ i32 u=v->n; f32 atk=1-expF(-ISR*1.6f/(p[A]+0.0004f)), dc=dcoef(p[D]*2.2f), rc=dcoef(p[R]*1.6f); f32 fa=1-expF(-ISR*1.6f/(p[FA]+0.0004f)), fd=dcoef(p[FD]*2.2f); i32 sh=(i32)p[SHAPE];
  f32 gl=p[GLIDE]>0?1-expF(-ISR*BL*0.25f*3/(p[GLIDE]+0.001f)):1; f32 norm=1.0f/sqrtF(u), vg=0.35f+0.65f*v->vel; f32 g=0,G=0,k=0,D4=0; i32 four=p[POLES]>=3; f32 hp2=dcoef(0.3f);
  f32 inc[8] __attribute__((aligned(16)))={0}, rinc[8] __attribute__((aligned(16))); for(i32 i=0;i<8;i++) rinc[i]=1; f32 subi=0, o2i=0, pwc=0.5f;
  for(i32 n=v->start;n<BL;n++){ if(((n-v->start)&15)==0){ v->cur+=(v->tgt-v->cur)*gl; v->vph+=p[VIBR]*16*ISR; v->lfo+=p[LFOR]*16*ISR; f32 on=clampf(v->age*ISR*2.5f-0.25f,0,1); f32 pit=v->cur+v->k[0]+p[VIB]*0.01f*on*sinT(v->vph); f32 f=mtof(pit)*ISR; if(f>0.45f) f=0.45f;
        for(i32 i=0;i<u;i++) inc[i]=f*exp2F(v->inc[i]*(1.0f/1200)), rinc[i]=1/inc[i]; pwc=clampf(p[PW]+p[PWM]*sinT(v->lfo*0.7f+0.2f),0.06f,0.94f); subi=f*0.5f; o2i=f*exp2F(p[O2S]*(1.0f/12));
        f32 c=p[CUT]*exp2F(p[FENV]*v->fenv*(1-p[VCUT]+p[VCUT]*v->vel)+p[LFOC]*sinT(v->lfo)+p[KEYT]*(v->cur-60)*(1.0f/12)+p[VCUT]*(v->vel-0.75f)*1.5f); g=gcoef(clampf(c,30,17000)); if(four){ G=g/(1+g); k=p[RES]*3.9f; D4=1/(1+k*G*G*G*G); } else k=2-1.93f*clampf(p[RES],0,1); }
    f32 L=0,R_=0; f32 pw=sh==1?pwc:0.5f;
    for(i32 q=0;q<u;q+=4){ v4*ph=(v4*)(v->ph+q); v4 dt=((v4*)inc)[q>>2]; v4 t=*ph+dt; t-=(v4)((i4)(v1(1))&(t>=1)); *ph=t; v4 y;
      if(sh==0){ y=2*t-1-vblep(t,dt,((v4*)rinc)[q>>2]); } else if(sh==1){ v4 t2=t+1-pw; t2-=(v4)((i4)(v1(1))&(t2>=1)); y=sel(t<pw,v1(1),v1(-1))+vblep(t,dt,((v4*)rinc)[q>>2])-vblep(t2,dt,((v4*)rinc)[q>>2])-(2*pw-1); }
      else if(sh==2) y=(4*vabs(t-0.5f)-1)*1.25f; else y=vsin(t)*1.3f;
      v4 a=y*((v4*)v->pl)[q>>2], b=y*((v4*)v->pr)[q>>2]; L+=a[0]+a[1]+a[2]+a[3]; R_+=b[0]+b[1]+b[2]+b[3]; }
    L*=norm; R_*=norm;
    if(p[SUBL]>0){ v->sph+=subi; if(v->sph>=1) v->sph-=1; f32 y=sinP(v->sph)*p[SUBL]; L+=y; R_+=y; }
    if(p[O2L]>0){ v->o2ph+=o2i; if(v->o2ph>=1) v->o2ph-=1; f32 y=(2*v->o2ph-1-blep(v->o2ph,o2i))*p[O2L]; L+=y; R_+=y; }
    if(p[NOIS]>0){ L+=nz()*p[NOIS]; R_+=nz()*p[NOIS]; }
    i32 dead=adsr(&v->env,&v->st,v->gate,atk,dc,p[S],rc); if(v->gate>0||v->fst==0) adsr(&v->fenv,&v->fst,1,fa,fd,p[FS],1); else v->fenv=p[FS]+(v->fenv-p[FS])*fd; v->gate--;
    f32 e=v->env*vg;
    if(four){ v4 x=(v4){L,R_,0,0}; v4 S_=G*(G*(G*v->ld[0]+v->ld[1])+v->ld[2])+v->ld[3]; S_*=1/(1+g); v4 y4=(G*G*G*G*x+S_)*D4, in=vsoft((x-k*y4)*0.7f)*1.42857f; for(i32 q=0;q<4;q++){ v4 vv=(in-v->ld[q])*G, y=vv+v->ld[q]; v->ld[q]=y+vv; in=y; } in*=(1+k*0.35f)*e; tl[n]+=in[0]; tr[n]+=in[1]; }
    else { f32 lp,bp,hp; svf(&v->l1,g,k,L,&lp,&bp,&hp); tl[n]+=lp*e; svf(&v->r1,g,k,R_,&lp,&bp,&hp); tr[n]+=lp*e; }
    if(dead&&v->gate<0){ v->on=0; break; } } if(v->gate<=0) v->rel=1; }
static void vFm(Voice*v,f32*p){ f32 f=mtof(v->pitch)*ISR, w1=f*p[FR1], w2=f*p[FR2]; f32 vel=v->vel, ix=1-p[FVEL]+p[FVEL]*vel*1.25f, ks=exp2F(-(v->pitch-60)*0.03f); f32 d1=dcoef(p[FD1]*ks), d2=dcoef(p[FD2]*ks), atk=1-expF(-ISR*1.6f/(p[FMA]+0.0004f)), dc=dcoef(p[FMD]*2.2f*ks), rc=dcoef(p[FMR]*1.6f); f32 dt=exp2F(p[FDET]*(1.0f/1200)); f32 i1=p[FI1]*ix*(1.0f/TAU)*ks, i2=p[FI2]*ix*(1.0f/TAU);
  f32 pn=clampf((v->pitch-64)*0.015f,-0.3f,0.3f);
  for(i32 n=v->start;n<BL;n++){ v->ph[0]+=f; v->ph[1]+=w1; v->ph[2]+=f*dt; v->ph[3]+=w2; for(i32 i=0;i<4;i++) if(v->ph[i]>=1) v->ph[i]-=floorF(v->ph[i]); v->e1*=d1; v->e2*=d2;
    f32 m1=sinP(v->ph[1])*i1*(0.25f+0.75f*v->e1), m2=sinP(v->ph[3])*i2*v->e2; f32 a=sinP(v->ph[0]+m1), b=sinP(v->ph[2]+m2+m1*0.5f); i32 dead=adsr(&v->env,&v->st,v->gate,atk,dc,p[FMS],rc); v->gate--; f32 e=v->env*(0.3f+0.7f*vel)*0.6f; tl[n]+=(a*0.95f+b*0.55f)*e*(1-pn); tr[n]+=(a*0.7f+b*0.85f)*e*(1+pn); if(dead&&v->gate<0){ v->on=0; break; } } if(v->gate<=0) v->rel=1; }
static void vMod(Voice*v,f32*p){ i32 N=v->n; f32 g=v->vel*(0.4f+0.6f*v->vel), pk=0; f32 bufm[BL]; for(i32 n=0;n<BL;n++) bufm[n]=0;
  for(i32 i=0;i<N;i++){ f32*m=&v->m[i*4]; f32 s=m[0],c=m[1],a=m[2],b=m[3]; for(i32 n=v->start;n<BL;n++){ f32 ns=s*a+c*b, nc=c*a-s*b; s=ns; c=nc; bufm[n]+=s; } m[0]=s; m[1]=c; }
  for(i32 n=v->start;n<BL;n++){ f32 x=bufm[n]; v->e1*=v->k[1]; f32 lp,bp,hp; if(v->e1>0.0005f){ svf(v->x1,v->k[3],1.2f,nz(),&lp,&bp,&hp); x+=bp*v->k[0]*v->e1; } if(v->gate<=0) v->e2*=v->k[2]; v->gate--; x*=g*v->e2; f32 on=clampf((v->age+n-v->start)*(1.0f/40),0,1); x*=on; tl[n]+=x*v->pl[0]; tr[n]+=x*v->pr[0]; pk=absf(x)>pk?absf(x):pk; }
  if(v->gate<=0) v->rel=1; if((v->rel&&v->e2<0.0003f)||(v->age>4000&&pk<0.00003f)) v->on=0; }
static void v808(Voice*v,f32*p){ f32 gl=1-expF(-ISR*3/(p[BGL]+0.004f)); for(i32 n=v->start;n<BL;n++){ v->cur+=(v->tgt-v->cur)*gl; v->e2*=v->k[1]; f32 f=mtof(v->cur)*ISR*(1+p[BSW]*v->e2*v->e2); v->ph[0]+=f; if(v->ph[0]>=1) v->ph[0]-=1; v->e1*=v->k[0]; v->env+=(1-v->env)*0.02f; if(v->gate<=0) v->e3=(v->rel?v->e3:1)*v->k[5], v->rel=1; else v->e3=1; v->gate--;
    f32 e=v->e1*v->env*v->e3*(0.4f+0.6f*v->vel); f32 y=sinP(v->ph[0]); y+=p[BHARM]*(0.5f*sinP(v->ph[0]*2)+0.3f*sinP(v->ph[0]*3)); y*=e; tl[n]+=y; tr[n]+=y; if(v->rel&&v->e3*v->e1<0.0002f){ v->on=0; break; } } }
static void vBell(Voice*v,f32*p){ f32 f=mtof(v->pitch)*ISR, f2=f*p[CRAT]; f32 gb=gcoef(clampf(mtof(v->pitch)*p[CBP],600,9000)); for(i32 n=v->start;n<BL;n++){ f32 t=v->ph[0]+f; if(t>=1) t-=1; v->ph[0]=t; f32 t2=t+0.5f; if(t2>=1) t2-=1; f32 a=(t<0.5f?1.0f:-1.0f)+blep(t,f)-blep(t2,f); t=v->ph[1]+f2; if(t>=1) t-=1; v->ph[1]=t; t2=t+0.5f; if(t2>=1) t2-=1; f32 b=(t<0.5f?1.0f:-1.0f)+blep(t,f2)-blep(t2,f2);
    v->e1*=v->k[0]; v->e2*=v->k[1]; if(v->gate<=0){ v->e3=(v->rel==2?v->e3:1)*v->k[5]; v->rel=2; } else v->e3=1; v->gate--; f32 e=(0.55f*v->e1+0.6f*v->e2)*v->e3; f32 x=(a*0.5f+b*0.42f); f32 lp,bp,hp; svf(v->x1,gb,0.9f,x,&lp,&bp,&hp); f32 on=clampf((v->age+n-v->start)*(1.0f/24),0,1); x=(bp*1.1f+0.33f*lp)*e*on*(0.4f+0.6f*v->vel); tl[n]+=x; tr[n]+=x; if(v->e1*v->e3<0.0002f&&v->rel){ v->on=0; break; } } }
static const f32 DUTY[4]={0.125f,0.25f,0.5f,0.75f};
static void vChip(Voice*v,f32*p){ // 옛 게임기 채널: 펄스, 4비트 삼각, 잡음. 60분의 1초마다 값이 바뀜
  i32 sh=(i32)p[XDUTY]; i32 fr=735; f32 tr_=v->m[0]; i32 a1=0,a2=0,a3=0; i32 code=(i32)tr_; if(code>0){ a1=code%32; a2=(code/32)%32; a3=(code/1024)%32; }
  for(i32 n=v->start;n<BL;n++){ i32 ag=v->age+n-v->start; i32 fm=ag/fr; f32 pit=v->pitch; if(code>0){ i32 rate=(i32)(p[XARPR]<1?1:p[XARPR]); i32 na=a3?4:3; i32 st=(fm/rate)%na; pit+=st==1?a1:st==2?a2:st==3?a3:0; }
    f32 vb=0; if(p[XVIB]>0&&fm>12) vb=p[XVIB]*0.01f*((fm/3)&1?1:-1)*((fm/3)&2?0.5f:1); 
    if(ag%fr==0||n==v->start) v->a1=mtof(pit+vb)*ISR; f32 f=v->a1; if(f>0.45f) f=0.45f;
    f32 t=v->ph[0]+f; f32 y=0; if(sh<4){ if(t>=1) t-=1; f32 pw=DUTY[sh]; f32 t2=t+1-pw; if(t2>=1) t2-=1; y=(t<pw?1.0f:-1.0f)+blep(t,f)-blep(t2,f)-(2*pw-1); y*=0.5f; }
    else if(sh==4){ if(t>=1) t-=1; f32 s=floorF(t*32); s=s<16?15-s:s-16; y=s*(1.0f/7.5f)-1; v->a3+=0.45f*(y-v->a3); y=v->a3*0.95f; }
    else { f32 nf=clampf(exp2F((v->pitch-60)*(1.0f/12))*4000*ISR,0.001f,1); t=v->ph[0]+nf; if(t>=1){ t-=1; v->a2=(ru()&1)?0.6f:-0.6f; } y=v->a2; }
    v->ph[0]=t; f32 lv; f32 sec=fm*(1.0f/60); if(v->gate>0){ lv=p[XSUS]+(1-p[XSUS])*expF(-sec*6.9f/(p[XDEC]+0.01f)*0.5f); v->e1=lv; } else { v->e1*=dcoef(p[XREL]); lv=v->e1; v->rel=1; } v->gate--; lv=floorF(lv*15*v->vel+0.5f)*(1.0f/15); v->env+=0.06f*(lv-v->env); y*=v->env; tl[n]+=y; tr[n]+=y; if(v->rel&&(lv<=0||(v->gate<-22050))&&v->env<0.0005f){ v->on=0; break; } } }
static void vTex(Voice*v,f32*p){ i32 k=(i32)p[TXK]; f32 dn=p[TXD]; f32 g1=gcoef(p[TXB]); for(i32 n=v->start;n<BL;n++){ v->e1+=(v->gate>0?1-v->e1:-v->e1)*0.00012f; v->gate--; if(v->gate<=0) v->rel=1; f32 L=0,Rr=0,lp,bp,hp; 
      if(k==0){ // 레코드판: 드문 틱 소리와 아주 작은 바스락거림
        if(rnd()<dn*0.00016f){ v->a1=(0.25f+rnd()*rnd()*1.0f)*(rnd()<0.5f?-1:1); v->a3=rnd(); } if(rnd()<dn*0.003f) v->a2=nz()*0.13f; f32 x=v->a1+v->a2; f32 pn=v->a3; v->a1*=0.80f; v->a2*=0.6f; svf(v->x1,g1,1.0f,x*3,&lp,&bp,&hp); L=bp*(0.5f+0.5f*pn); Rr=bp*(1-0.5f*pn); f32 h=nz()*0.012f; f32 h2=nz()*0.012f; v->a4+=0.25f*(h-v->a4); v->a5+=0.25f*(h2-v->a5); L+=v->a4; Rr+=v->a5; }
      else if(k==1){ // 비
        f32 w=nz()*0.16f, w2=nz()*0.16f; svf(v->x1,g1,1.3f,w,&lp,&bp,&hp); L=bp; svf(v->x1+2,g1,1.3f,w2,&lp,&bp,&hp); Rr=bp; if(rnd()<dn*0.004f){ v->a1=(0.1f+rnd()*0.5f); v->a3=rnd(); v->k[3]=1500+4500*rnd(); v->k[4]=0; } v->a1*=0.993f; v->k[4]+=v->k[3]*ISR; f32 d=sinT(v->k[4])*v->a1*0.45f; L+=d*v->a3; Rr+=d*(1-v->a3); }
      else { // 바람, 파도: 느리게 여닫히는 잡음
        v->lfo+=0.07f*ISR; v->vph+=0.113f*ISR; f32 mo=0.5f+0.5f*sinT(v->lfo), mo2=0.5f+0.5f*sinT(v->vph+0.4f); if((n&15)==0) v->k[0]=gcoef(p[TXB]*exp2F(1.6f*mo-0.8f)); f32 q=v->k[0]>0?v->k[0]:g1; svf(v->x1,q,0.6f,nz()*0.3f,&lp,&bp,&hp); L=bp*(0.25f+0.75f*mo); svf(v->x1+2,q,0.6f,nz()*0.3f,&lp,&bp,&hp); Rr=bp*(0.25f+0.75f*mo2); }
      tl[n]+=L*v->e1*v->vel; tr[n]+=Rr*v->e1*v->vel; } if(v->rel&&v->e1<0.001f) v->on=0; }
static const f32 MET6[6]={205.3f,304.4f,369.6f,522.7f,540.0f,800.0f};
IN f32 metal(Voice*v,f32 tu){ f32 s=0; for(i32 i=0;i<6;i++){ f32 f=MET6[i]*tu*ISR; f32 t=v->ph[i]+f; if(t>=1) t-=1; v->ph[i]=t; f32 t2=t+0.5f; if(t2>=1) t2-=1; s+=(t<0.5f?1.0f:-1.0f)+blep(t,f)-blep(t2,f); } return s*0.17f; }
static void vDrum(Voice*v,f32*p){ i32 id=v->id; f32 vel=v->vel, lp,bp,hp, tw=v->k[23]; f32 dec=v->k[2]; f32 g1=0,g2=0;
  if(id==1){ g1=gcoef(p[SNB]*(0.8f+0.3f*vel)); g2=gcoef(700); } else if(id==2){ g1=gcoef(p[CLB]*tw); g2=gcoef(650);} else if(id==3||id==4){ g1=gcoef(p[HBR]); g2=gcoef(6500*p[HTU]); } else if(id==8){ g1=gcoef(6200*tw); } else if(id==9){ g1=gcoef(5200); g2=gcoef(3800);} else if(id==10||id==14){ g1=gcoef(4200); g2=gcoef(9000);} else if(id==13) g1=gcoef(1900*tw); else if(id==5) g1=gcoef(1900);
  for(i32 n=v->start;n<BL;n++){ i32 ag=v->age+n-v->start; f32 sec=ag*ISR, L=0,Rr=0;
    if(id==0){ v->e1*=v->k[0]; v->e2*=v->k[1]; if(sec>p[KHLD]) v->e3*=dec; f32 f=p[KF]*(1+p[KSW]*v->e1*3+p[KSW]*0.42f*v->e2); v->ph[0]+=f*ISR; if(v->ph[0]>=1) v->ph[0]-=1; f32 on=clampf(ag*(1.0f/14),0,1); f32 x=sinP(v->ph[0])*v->e3*on; if(ag<900){ f32 c=nz()*expF(-sec*900)*p[KCLK]*0.8f; svf(v->x1,gcoef(3800),1.0f,c,&lp,&bp,&hp); x+=bp*1.5f+sinT(sec*2600*(1-sec*20))*expF(-sec*420)*p[KCLK]*0.35f; } x*=(0.35f+0.65f*vel); f32 dr=1+p[KDRV]*5; x=softF(x*dr)/softF(dr); L=Rr=x; }
    else if(id==1){ v->e1*=v->k[0]; v->e2*=v->k[1]; v->e3*=dec; f32 f=p[SNT]*tw*(1+0.55f*v->e1); v->ph[0]+=f*ISR; v->ph[1]+=f*1.61f*ISR; if(v->ph[0]>=1) v->ph[0]-=1; if(v->ph[1]>=1) v->ph[1]-=1; f32 b=(sinP(v->ph[0])*0.75f+sinP(v->ph[1])*0.35f)*v->e2*v->e2; f32 ne=v->e3; f32 gt=p[SNG]; if(gt>0){ f32 gl=0.21f; f32 pl=sec<gl?0.5f*gt*(0.75f+0.25f*(1-sec/gl)):0.5f*gt*0.75f*expF(-(sec-gl)*90); if(pl>ne) ne=pl; }
      f32 on=clampf(ag*(1.0f/20),0,1); f32 a=nz(),c=nz(); svf(v->x1,g1,0.85f,a,&lp,&bp,&hp); f32 x1=bp*0.7f+hp*0.45f; svf(v->x1+2,g1,0.85f,c,&lp,&bp,&hp); f32 x2=bp*0.7f+hp*0.45f; f32 mm=(x1+x2)*0.5f, w=0.22f+0.5f*clampf(sec*12,0,1); x1=mm+(x1-mm)*w*1.5f; x2=mm+(x2-mm)*w*1.5f; f32 cr=expF(-sec*380)*0.5f*nz(); L=(b*(1-0.35f*p[SNN])+x1*ne*p[SNN]*1.15f+cr*p[SNN])*on; Rr=(b*(1-0.35f*p[SNN])+x2*ne*p[SNN]*1.15f+cr*p[SNN])*on; f32 q=0.35f+0.65f*vel; L=softF(L*1.7f*q); Rr=softF(Rr*1.7f*q); }
    else if(id==2){ f32 e=0; static const f32 bt[4]={0,0.0105f,0.0212f,0.031f}; for(i32 b=0;b<4;b++) if(sec>=bt[b]){ f32 q=expF(-(sec-bt[b])*(b==3?0:260)); if(b==3){ v->e3*=dec; q=v->e3; } e=b==3?(q>e?q:e):(e>q?e:q); } f32 a=nz(),c=nz(); f32 m=(a+c)*0.5f; a=m*0.5f+a*0.8f; c=m*0.5f+c*0.8f; f32 h1; svf(v->x1,g1,0.75f,a,&lp,&bp,&hp); h1=bp+0.12f*hp; svf(v->x1+2,g1,0.75f,c,&lp,&bp,&hp); f32 q=(0.3f+0.7f*vel)*1.5f; L=h1*e*q; Rr=(bp+0.12f*hp)*e*q; }
    else if(id==3||id==4){ v->e3*=dec; f32 m=metal(v,p[HTU]*tw*1.0f); f32 x=m*(1-p[HNO])*1.6f+nz()*p[HNO]*0.8f; svf(v->x1,g2,0.7f,x,&lp,&bp,&hp); x=hp*0.8f+bp*0.45f; svf(v->x1+2,g1,1.1f,x,&lp,&bp,&hp); x=lp; f32 on=clampf(ag*(1.0f/10),0,1); x*=v->e3*on*(0.12f+0.88f*vel*vel)*1.3f; L=x*(1-v->k[22]); Rr=x*(1+v->k[22]); }
    else if(id==5){ v->e3*=dec; v->ph[0]+=1720*tw*ISR; v->ph[1]+=490*tw*ISR; f32 x=(sinT(v->ph[0])*0.6f+sinT(v->ph[1])*0.7f)*v->e3+nz()*expF(-sec*1400)*0.5f; svf(v->x1,g1,1.0f,x,&lp,&bp,&hp); x=(bp+lp*0.35f+hp*0.2f)*(0.3f+0.7f*vel); L=x*1.05f; Rr=x*0.9f; }
    else if(id==6||id==7){ v->e2*=v->k[1]; v->e3*=dec; f32 f=(id==6?98:215)*p[PTU]*exp2F(v->dur<0?0:0)*(1+0.5f*v->e2); v->ph[0]+=f*ISR; if(v->ph[0]>=1) v->ph[0]-=1; f32 x=(sinP(v->ph[0])+0.18f*sinP(v->ph[0]*2.0f))*v->e3+nz()*expF(-sec*600)*0.14f; x*=0.3f+0.7f*vel; f32 on=clampf(ag*(1.0f/16),0,1); L=x*on*0.8f; Rr=x*on*1.05f; }
    else if(id==8){ f32 at=sec<0.018f?sec*(1.0f/0.018f):1; if(sec>0.018f) v->e3*=dec; svf(v->x1,g1,0.55f,nz(),&lp,&bp,&hp); f32 x=bp*at*v->e3*(0.15f+0.85f*vel)*0.9f; L=x*(1+v->k[22]); Rr=x*(1-v->k[22]); }
    else if(id==9||id==10||id==14){ v->e3*=dec; f32 m=metal(v,(id==9?1.63f:1.37f)*tw); f32 a=nz(),c=nz(); f32 q=id==9?0.35f:0.75f; f32 x=m*(1-q)+a*q*0.6f, y=m*(1-q)+c*q*0.6f; svf(v->x1,g1,0.8f,x,&lp,&bp,&hp); L=hp*0.7f+bp*0.3f; svf(v->x1+2,g1,0.8f,y,&lp,&bp,&hp); Rr=hp*0.7f+bp*0.3f; f32 e=v->e3; if(id==9) e*=0.6f+0.4f*expF(-sec*40)*2; if(id==14){ f32 T=v->dur*ISR; f32 r=clampf(sec/T,0,1); e=r*r*r; if(sec>=T){ v->on=0; break; } } e*=0.25f+0.75f*vel; L*=e; Rr*=e; }
    else if(id==11){ // 라이저: 점점 높아지는 잡음과 톱니
      f32 T=v->dur*ISR; f32 r=clampf(sec/T,0,1); if(sec>=T){ v->on=0; break; } if((ag&15)==0) v->k[0]=gcoef(350*exp2F(r*4.3f)); svf(v->x1,v->k[0],0.35f,nz()*0.5f,&lp,&bp,&hp); L=bp; svf(v->x1+2,v->k[0],0.35f,nz()*0.5f,&lp,&bp,&hp); Rr=bp; f32 e=r*r*vel*0.55f; L*=e; Rr*=e; }
    else if(id==12){ v->e3*=dec; f32 f=34+70*expF(-sec*9); v->ph[0]+=f*ISR; if(v->ph[0]>=1) v->ph[0]-=1; f32 x=softF(sinP(v->ph[0])*1.6f)*v->e3; svf(v->x1,gcoef(1600*expF(-sec*3)+120),0.8f,nz()*expF(-sec*5),&lp,&bp,&hp); L=(x+lp*0.6f)*vel; Rr=L; }
    else if(id==13){ v->e3*=dec; svf(v->x1,g1,0.35f,nz(),&lp,&bp,&hp); f32 x=bp*v->e3*(0.3f+0.7f*vel)*1.1f; L=x; Rr=x; }
    tl[n]+=L; tr[n]+=Rr; if(id!=11&&id!=14&&v->e3<0.00005f&&sec>0.24f){ v->on=0; break; } } }

// ---- 트랙 효과 ----
static const f32 FMT[4][3]={{730,1090,2440},{450,800,2830},{300,870,2240},{530,1840,2480}}; // 아 오 우 에
static v4 tb[BL];
static void trackFx(i32 t){ f32*p=P[t]; Fx*f=&F[t]; v4 lp,bp,hp; i32 vec=p[FORM]>0||p[DRIVE]>0; if(vec) for(i32 n=0;n<BL;n++) tb[n]=(v4){tl[n],tr[n],0,0};
  if(p[FORM]>0){ f32 q=clampf(p[FORM]-1,0,2.999f); i32 i=(i32)q; f32 fr=q-i; f32 g[3]; for(i32 k=0;k<3;k++) g[k]=gcoef(FMT[i][k]*(1-fr)+FMT[i+1][k]*fr); static const f32 A3[3]={0.17f,-0.175f,0.1f}; for(i32 n=0;n<BL;n++){ v4 y=v1(0), x=tb[n]; for(i32 k=0;k<3;k++){ vsvf(f->fm[k],g[k],0.16f+0.03f*k,x,&lp,&bp,&hp); y+=bp*A3[k]; } tb[n]=y*1.35f+x*0.16f; } }
  if(p[DRIVE]>0){ f32 g=db(p[DRIVE]), mx=p[DRMIX], mk=0.8f/(0.35f+0.65f*tanhF(g*0.5f)), bi=p[BIAS]; for(i32 n=0;n<BL;n++){ v4 in=tb[n], x=in*g+bi, Fq=vlncosh(x), d=x-f->adx; i4 sm=vabs(d)<0.004f; v4 y=sel(sm,vtanh(0.5f*(x+f->adx)),(Fq-f->adF)/sel(sm,v1(1),d)); f->adx=x; f->adF=Fq; f->dcv+=0.0007f*(y-f->dcv); y=(y-f->dcv)*mk; tb[n]=in*(1-mx)+y*mx; } }
  if(vec) for(i32 n=0;n<BL;n++){ tl[n]=tb[n][0]; tr[n]=tb[n][1]; }
  if(p[BITS]>0){ f32 st=exp2F(p[BITS]-1), is=1/st, dv=p[SRDIV]<1?1:p[SRDIV]; for(i32 n=0;n<BL;n++){ f->cc+=1; if(f->cc>=dv){ f->cc-=dv; f->ch[0]=floorF(tl[n]*st+0.5f)*is; f->ch[1]=floorF(tr[n]*st+0.5f)*is; } tl[n]=f->ch[0]; tr[n]=f->ch[1]; } }
  i32 uh=p[HP]>15, ul=p[LP]>0&&p[LP]<18500, uk=p[PKG]!=0; if(uh||ul||uk){ f32 g1=uh?gcoef(p[HP]):0, g2=ul?gcoef(p[LP]):0, k2=1.414f-1.3f*clampf(p[LPQ],0,1), g3=uk?gcoef(p[PKF]):0, k3=1/(p[PKQ]<0.2f?0.2f:p[PKQ]), a3=uk?db(p[PKG])-1:0;
    for(i32 n=0;n<BL;n++){ v4 x=(v4){tl[n],tr[n],0,0}; if(uh){ vsvf(f->hp,g1,1.3f,x,&lp,&bp,&hp); x=hp; } if(ul){ vsvf(f->lp,g2,k2,x,&lp,&bp,&hp); x=lp; } if(uk){ vsvf(f->pk,g3,k3,x,&lp,&bp,&hp); x+=bp*k3*a3; } tl[n]=x[0]; tr[n]=x[1]; } }
  if(p[CHOR]>0||p[WOW]>0){ f32 mx=p[CHOR]; for(i32 n=0;n<BL;n++){ f->dl[0][f->w]=tl[n]; f->dl[1][f->w]=tr[n]; f->lph+=0.61f*ISR; if(f->lph>1) f->lph-=1; f->wph+=0.53f*ISR; if(f->wph>1) f->wph-=1; f->wn+=0.00035f*(nz()-f->wn); f32 wo=p[WOW]*(sinT(f->wph)*22+sinT(f->wph*7.3f)*2.0f+f->wn*600); 
      for(i32 c=0;c<2;c++){ f32 base=60+22*p[WOW]+80*p[WOW]+wo; if(p[WOW]<=0) base=1; f32 d=base<1?1:base; f32 q=f->w-d; i32 iq=(i32)floorF(q); f32 fr=q-iq; f32 y=f->dl[c][iq&(CHN-1)]*(1-fr)+f->dl[c][(iq+1)&(CHN-1)]*fr; if(mx>0){ f32 e=d+330+120*sinT(f->lph+(c?0.5f:0)); q=f->w-e; iq=(i32)floorF(q); fr=q-iq; f32 z=f->dl[c][iq&(CHN-1)]*(1-fr)+f->dl[c][(iq+1)&(CHN-1)]*fr; e=d+520+95*sinT(f->lph*1.31f+(c?0.25f:0.75f)); q=f->w-e; iq=(i32)floorF(q); fr=q-iq; f32 z2=f->dl[1-c][iq&(CHN-1)]*(1-fr)+f->dl[1-c][(iq+1)&(CHN-1)]*fr; y=y*(1-0.35f*mx)+(z*0.6f+z2*0.35f)*mx; } if(c) tr[n]=y; else tl[n]=y; } f->w=(f->w+1)&(CHN-1); } }
  if(p[TREM]>0){ for(i32 n=0;n<BL;n++){ f->tph+=p[TREMR]*ISR; if(f->tph>1) f->tph-=1; f32 s=sinT(f->tph)*p[TREM]; tl[n]*=1+s*0.5f; tr[n]*=1-s*0.5f; } } }
// K 가중치 (ITU-R BS.1770, 44.1kHz 계수)
static const f32 KA[5]={1.5308412f,-2.6509799f,1.1690790f,-1.6636551f,0.7125954f}, KB[2]={-1.9891696f,0.9891990f};
IN v4 vkw(v4*z,v4 x){ v4 y=KA[0]*x+z[0]; z[0]=KA[1]*x-KA[3]*y+z[1]; z[1]=KA[2]*x-KA[4]*y; v4 w=y+z[2]; z[2]=-2*y-KB[0]*w+z[3]; z[3]=y-KB[1]*w; return w; }
IN f32 kw(f32*z,f32 x){ f32 y=KA[0]*x+z[0]; z[0]=KA[1]*x-KA[3]*y+z[1]; z[1]=KA[2]*x-KA[4]*y; f32 w=y+z[2]; z[2]=-2*y-KB[0]*w+z[3]; z[3]=y-KB[1]*w; return w; }

static void block(f32*OLp,f32*ORp){
  while(iau<nau&&AU[iau][0]<now+BL){ f32*a=AU[iau++]; i32 t=(i32)a[1],q=(i32)a[2]; i32 nb=(i32)(a[4]/BL); if(nb<1){ P[t][q]=a[3]; PN[t][q]=0; } else { PT[t][q]=a[3]; PN[t][q]=nb; } }
  for(i32 t=0;t<NT;t++) for(i32 q=0;q<V0+28;q++) if(PN[t][q]>0){ f32 c=P[t][q], g=PT[t][q]; if((q==LP||q==CUT||q==HP)&&c>1&&g>1) P[t][q]=c*exp2F(log2F(g/c)/PN[t][q]); else P[t][q]=c+(g-c)/PN[t][q]; PN[t][q]--; }
  while(iev<nev&&EV[iev][0]<now+BL){ f32*e=EV[iev++]; i32 off=(i32)(e[0]-now); if(off<0) off=0; i32 t=(i32)e[2]; if(solo<0||solo==t||(solo>=0&&P[t][KIND]==K_DRUM&&0)) noteOn(t,e[3],e[4],(i32)e[1],e[5],off); }
  for(i32 n=0;n<BL;n++) ml[n]=mr[n]=al[n]=ar[n]=bl[n]=br[n]=el[n]=er[n]=0;
  f32 dl_=M[9]*M[0]; for(i32 n=0;n<BL;n++){ f32 t=(f32)(now+n-duckAt), e=0; if(t>=0&&t<dl_+90){ if(t<90) e=t*(1.0f/90); else { f32 q=(t-90)/dl_; e=1-q; e=e*e*(3-2*e); } } du[n]=e*duckV; }
  i32 has[NT]; for(i32 t=0;t<NT;t++) has[t]=0; for(i32 i=0;i<NV;i++) if(V[i].on) has[V[i].t]=1;
  for(i32 t=0;t<NT;t++){ f32*p=P[t]; if(!has[t]&&F[t].quiet>90) continue; if(has[t]) F[t].quiet=0; else F[t].quiet++; for(i32 n=0;n<BL;n++) tl[n]=tr[n]=0;
    if(has[t]) for(i32 i=0;i<NV;i++){ Voice*v=&V[i]; if(!v->on||v->t!=t) continue; switch(v->kind){ case K_SUB:vSub(v,p);break; case K_FM:vFm(v,p);break; case K_MOD:vMod(v,p);break; case K_DRUM:vDrum(v,p);break; case K_808:v808(v,p);break; case K_BELL:vBell(v,p);break; case K_CHIP:vChip(v,p);break; default:vTex(v,p); } v->age+=BL-v->start; v->start=0; }
    trackFx(t); f32 pn=p[PAN], gl=p[GAIN]*sqrtF(1-pn), gr=p[GAIN]*sqrtF(1+pn), dk=p[DUCK], a=p[RVA],b=p[RVB],d=p[DLY]; v4 ev=v1(0);
    for(i32 n=0;n<BL;n++){ f32 L=tl[n]*gl,Rr=tr[n]*gr; v4 kq=vkw(KZ[t],(v4){L,Rr,0,0}); ev+=kq*kq; f32 g=1-dk*du[n]; L*=g; Rr*=g; ml[n]+=L; mr[n]+=Rr; al[n]+=L*a; ar[n]+=Rr*a; bl[n]+=L*b; br[n]+=Rr*b; el[n]+=L*d; er[n]+=Rr*d; } metA[t]+=ev[0]+ev[1]; }
  metC+=BL; if(metC>=4410){ if(metN<1024){ for(i32 t=0;t<NT;t++) MET[t][metN]=metA[t]/metC; metN++; } for(i32 t=0;t<NT;t++) metA[t]=0; metC=0; }
  // 딜레이 (좌우로 튀며 점점 어두워짐)
  f32 dL=clampf(M[1]*M[0],200,DLN-400), dR=clampf(M[2]*M[0],200,DLN-400), fb=M[3], lpc=1-expF(-TAU*M[4]*ISR);
  f32 dmo=9*sinT(dph); dph+=0.37f*ISR*BL; if(dph>1) dph-=1; f32 dmi=(9*sinT(dph)-dmo)*(1.0f/BL);
  for(i32 n=0;n<BL;n++){ f32 mo=dmo+dmi*n; f32 y[2]; for(i32 c=0;c<2;c++){ f32 q=dw-(c?dR:dL)-mo-10; i32 iq=(i32)floorF(q); f32 fr=q-iq; y[c]=DB[c][iq&(DLN-1)]*(1-fr)+DB[c][(iq+1)&(DLN-1)]*fr; dlp[c]+=lpc*(y[c]-dlp[c]); dhp[c]+=0.028f*(dlp[c]-dhp[c]); y[c]=dlp[c]-dhp[c]; } f32 mi=(el[n]+er[n])*0.5f; DB[0][dw]=softF(el[n]*0.35f+mi*0.65f+y[1]*fb); DB[1][dw]=softF(er[n]*0.35f+y[0]*fb+mi*0.15f); dw=(dw+1)&(DLN-1); f32 g=1-0.45f*du[n]; ml[n]+=y[0]*g; mr[n]+=y[1]*g; bl[n]+=y[0]*0.18f; br[n]+=y[1]*0.18f; }
  static f32 rl[BL],rr[BL]; rev(&RA,al,ar,rl,rr); for(i32 n=0;n<BL;n++){ ml[n]+=rl[n]; mr[n]+=rr[n]; } rev(&RB,bl,br,rl,rr); for(i32 n=0;n<BL;n++){ f32 g=1-0.55f*du[n]*(M[20]); ml[n]+=rl[n]*g; mr[n]+=rr[n]*g; }
  // 마스터: 저음 정리, EQ, 글루 압축, 포화, 테이프
  f32 lsG=db(M[12])-1, hsG=db(M[13])-1, mdG=db(M[18])-1, prG=db(M[21])-1; f32 lp,bp,hp, gL=gcoef(30), gS=gcoef(110), gLs=gcoef(90), gHs=gcoef(6500), gMd=gcoef(450), gPr=gcoef(2600), gLP=gcoef(M[14]>100?M[14]:19000); f32 wd=M[16];
  for(i32 n=0;n<BL;n++){ f32 m=(ml[n]+mr[n])*0.5f, s=(ml[n]-mr[n])*0.5f*wd; svf(mz,gL,1.414f,m,&lp,&bp,&hp); m=hp; svf(mz+2,gS,1.414f,s,&lp,&bp,&hp); s=hp;
    if(lsG!=0){ svf(mz+4,gLs,1.414f,m,&lp,&bp,&hp); m+=lp*lsG; } if(mdG!=0){ svf(mz+20,gMd,1.25f,m,&lp,&bp,&hp); m+=bp*1.25f*mdG; } if(prG!=0){ svf(mz+16,gPr,1.4f,m,&lp,&bp,&hp); m+=bp*1.4f*prG; svf(mz+18,gPr,1.4f,s,&lp,&bp,&hp); s+=bp*1.4f*prG; } if(hsG!=0){ svf(mz+6,gHs,1.414f,m,&lp,&bp,&hp); m+=hp*hsG; svf(mz+8,gHs,1.414f,s,&lp,&bp,&hp); s+=hp*hsG; }
    f32 L=m+s,Rr=m-s; if(M[10]>0){ f32 x=(L*L+Rr*Rr)*0.5f; mz[10]+=(x>mz[10]?0.0012f:0.00022f)*(x-mz[10]); if((n&7)==0){ f32 lv=1.5051500f*log2F(mz[10]*2+1e-9f)*2, ov=lv+15; f32 gr=ov>0?-ov*0.5f*M[10]:0; gc+=0.03f*(db(gr)-gc); } L*=gc; Rr*=gc; }
    if(M[11]>0){ f32 a=1+M[11]*2; L=softF(L*a)/a*(1+M[11]*0.35f); Rr=softF(Rr*a)/a*(1+M[11]*0.35f); }
    if(M[15]>0||M[19]>0){ wowP+=0.47f*ISR; if(wowP>1) wowP-=1; wowN+=0.0003f*(nz()-wowN); f32 h=M[19]*0.002f; wowb[0][wowW]=L+nz()*h; wowb[1][wowW]=Rr+nz()*h; f32 d=2+M[15]*(150+75*sinT(wowP)+7*sinT(wowP*13.1f)+wowN*1500); d=clampf(d,1,2000); f32 q=wowW-d; i32 iq=(i32)floorF(q); f32 fr=q-iq; L=wowb[0][iq&2047]*(1-fr)+wowb[0][(iq+1)&2047]*fr; Rr=wowb[1][iq&2047]*(1-fr)+wowb[1][(iq+1)&2047]*fr; wowW=(wowW+1)&2047; }
    if(M[14]>100&&M[14]<18000){ svf(mz+12,gLP,1.3f,L,&lp,&bp,&hp); L=lp; svf(mz+14,gLP,1.3f,Rr,&lp,&bp,&hp); Rr=lp; }
    OLp[n]=L; ORp[n]=Rr; } now+=BL; }
EX(render) void render(i32 blocks){ for(i32 b=0;b<blocks&&b<64;b++) block(OL+b*BL,OR+b*BL); }

// ---- 마무리: 크기 맞추기와 피크 제한. 조각씩 넣고 조각씩 받음 ----
static f32 lz[2][4]; static f32 le; static i32 lc; 
EX(loud_reset) void loud_reset(void){ memset(lz,0,sizeof lz); le=0; lc=0; }
EX(loud) f32 loud(i32 n){ f32 e=0; for(i32 i=0;i<n;i++){ f32 a=kw(lz[0],OL[i]),b=kw(lz[1],OR[i]); e+=a*a+b*b; } return e; }
#define LK 220
static f32 lb[2][LK], lcur, lsm, lhp[2][3]; static i32 li, lhold; static f32 lneed;
static f32 dqv[LK+2]; static i32 dqi[LK+2], dqh, dqt, lnow; // 앞으로 5밀리초 안의 가장 큰 피크 (단조 큐)
EX(lim_reset) void lim_reset(void){ memset(lb,0,sizeof lb); memset(lhp,0,sizeof lhp); lcur=1; lsm=1; li=0; dqh=dqt=0; lnow=0; }
IN f32 clipS(f32 x){ f32 a=absf(x); if(a<0.6f) return x; f32 y=0.6f+0.4f*tanhF((a-0.6f)*2.5f); return x<0?-y:y; }
IN f32 midpk(f32*h,f32 x){ f32 m=absf(0.5625f*(h[0]+h[1])-0.0625f*(x+h[2]))*1.06f; h[2]=h[1]; h[1]=h[0]; h[0]=x; f32 a=absf(x); return a>m?a:m; } // 표본 사이의 봉우리까지 어림
EX(limit) void limit(i32 n,f32 gain,f32 ceil,f32 clip){ for(i32 i=0;i<n;i++){ f32 L=OL[i]*gain,Rr=OR[i]*gain; if(clip>0){ L=L*(1-clip)+clip*clipS(L); Rr=Rr*(1-clip)+clip*clipS(Rr); }
    f32 p1=midpk(lhp[0],L), p2=midpk(lhp[1],Rr), p=p1>p2?p1:p2; lb[0][li]=L; lb[1][li]=Rr;
    while(dqt!=dqh){ i32 b=(dqt+LK+1)%(LK+2); if(dqv[b]<=p) dqt=b; else break; } dqv[dqt]=p; dqi[dqt]=lnow; dqt=(dqt+1)%(LK+2); if(dqi[dqh]<=lnow-LK) dqh=(dqh+1)%(LK+2); lnow++;
    f32 mx=dqv[dqh], mn=mx>ceil?ceil/mx:1; if(mn<lcur) lcur=mn; else lcur+=(mn-lcur)*0.00035f; lsm+=(lcur-lsm)*0.03f; li++; if(li>=LK) li=0; f32 a=lb[0][li]*lsm,b=lb[1][li]*lsm; OL[i]=clampf(a,-ceil,ceil); OR[i]=clampf(b,-ceil,ceil); } }
