global.window=global;
for(const x of ['pools','new-pools','scenic-pools','bonus-pools','expansion-pools','vacation-pool','expansion-images','setup-photos','image-references','travel-image-references','music-image-references','extra-image-references','pokemon-image-index','images'])require('../docs/'+x+'.js');
const entries={};
for(const [category,pool] of Object.entries(DraftPools))for(const [name,desc] of pool.items){
 if(DraftSetupPhotos[category+'|'+name])continue;
 const key=category+'|'+name;
 const refs=DraftImages.known(category,name);
 const spec=DraftImages.info(category,name,desc);
 entries[key]={refs,spec,category,name};
}
process.stdout.write(JSON.stringify(entries));
