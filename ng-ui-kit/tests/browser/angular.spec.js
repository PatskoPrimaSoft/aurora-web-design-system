import{test}from'@playwright/test';import{checkAngular,assertConsumers}from'../../tools/check-angular.mjs';
test('installed Angular consumers preserve base, charts and legacy contracts',async({page})=>{
 // Four consumers with tarball install, AOT builds and browser contracts need more
 // than 10 minutes alongside the rest of the matrix; 15 minutes leaves headroom.
 test.setTimeout(900000);const consumers=await checkAngular();try{await assertConsumers(page,consumers);}finally{await page.goto('about:blank');await consumers.close();}
});
