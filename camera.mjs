import {createRequire} from 'node:module';
import {createReader} from './signal.mjs';
const require=createRequire(import.meta.url);
const {SmartSpectraSDK,CameraSelection,MetricType,decodeMetrics,SmartSpectraLogLevel,ProcessingStatus,ValidationCode}=require('@smartspectra/node-sdk');
const apiKey=process.env.SMARTSPECTRA_API_KEY;
const reader=createReader(decodeMetrics);
const messages={kNoFaceFound:'Face not found',kMultipleFacesFound:'Only one person, please',kFaceNotCentered:'Center your face',kFaceSizeOutOfRange:'Adjust distance',kTooDark:'More light needed',kTooBright:'Move away from glare',kFaceTooFar:'Move closer',kFaceTooClose:'Move back',kFaceNotForward:'Look toward the camera',kExcessiveMotion:'Hold still',kCameraTuning:'Tuning camera',kFrameRateTooLow:'Frame rate too low'};
const send=msg=>{if(process.connected&&!closing)process.send(msg)};
let sdk,closing=false;
async function stop(){
 if(closing)return;closing=true;
 try{await sdk?.stopAsync()}catch{}
 try{await sdk?.destroy()}catch{}
 process.exit(0)
}
function fail(code){
 send({type:'error',reason:'SmartSpectra error '+(Number.isInteger(code)?code:'— check camera permissions and key')});
 setImmediate(stop)
}
process.on('disconnect',stop);process.on('SIGTERM',stop);process.on('message',msg=>{if(msg==='stop')stop()});
try{
 if(!apiKey)throw Error('Key missing');
 sdk=new SmartSpectraSDK({apiKey,requestedMetrics:[MetricType.BLINKING],enableTelemetry:false,enableAccumulatedOutput:false,logLevel:SmartSpectraLogLevel.kNone});
 sdk.on('processingStatus',status=>{
  if(status===ProcessingStatus.kRunning)send({type:'camera'});
  if(status===ProcessingStatus.kError)fail();
 });
 sdk.on('validationStatus',code=>{
  let key=Object.keys(ValidationCode).find(k=>ValidationCode[k]===code);
  send({type:'validation',ok:reader.validate(code),hint:code===0?'Tracking':messages[key]||'Reposition in view'});
 });
 sdk.on('metrics',(buf,ts)=>{
  try{for(const s of reader.read(buf,ts))send(s)}catch{fail()}
 });
 sdk.on('error',code=>fail(code));
 sdk.useCamera(CameraSelection.default);sdk.start();
}catch(error){fail(error.code)}
