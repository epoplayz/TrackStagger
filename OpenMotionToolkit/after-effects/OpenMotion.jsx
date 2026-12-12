/* OpenMotion Toolkit v0.1.0 - After Effects ScriptUI panel */
(function (host) {
    var presets = [
        {name: 'Float - Position', match: 'ADBE Position', a: '30', f: '0.8', code: 'var v=value; var y=A*Math.sin(2*Math.PI*F*(time-inPoint));\n(v.length===3)?[v[0],v[1]+y,v[2]]:[v[0],v[1]+y];'},
        {name: 'Shake - Position', match: 'ADBE Position', a: '12', f: '8', code: 'wiggle(F,A);'},
        {name: 'Pulse - Scale', match: 'ADBE Scale', a: '8', f: '1.5', code: 'var v=value; var m=1+(A/100)*Math.sin(2*Math.PI*F*(time-inPoint));\n(v.length===3)?[v[0]*m,v[1]*m,v[2]*m]:[v[0]*m,v[1]*m];'},
        {name: 'Swing - Rotation / Z Rotation', match: 'ADBE Rotate Z', a: '12', f: '1', code: 'value+A*Math.sin(2*Math.PI*F*(time-inPoint));'}
    ];
    var w = (host instanceof Panel) ? host : new Window('palette','OpenMotion Toolkit v0.1',undefined,{resizeable:true});
    w.orientation='column'; w.alignChildren=['fill','top']; w.margins=14;
    w.add('statictext',undefined,'Select layers, then choose a motion preset.');
    var names=[]; for(var i=0;i<presets.length;i++) names.push(presets[i].name);
    var menu=w.add('dropdownlist',undefined,names); menu.selection=0;
    function field(label, initial){var g=w.add('group');g.add('statictext',undefined,label);var e=g.add('edittext',undefined,initial);e.characters=9;return e;}
    var amp=field('Amplitude',presets[0].a), freq=field('Frequency (Hz)',presets[0].f);
    var replace=w.add('checkbox',undefined,'Replace existing expressions'); replace.value=false;
    var apply=w.add('button',undefined,'Apply Motion');
    var status=w.add('statictext',undefined,'Ready'); status.characters=42;
    menu.onChange=function(){var p=presets[menu.selection.index];amp.text=p.a;freq.text=p.f;};
    apply.onClick=function(){
        var comp=app.project.activeItem;
        if(!(comp instanceof CompItem)||comp.selectedLayers.length===0){alert('Open a composition and select at least one layer.');return;}
        var a=Number(amp.text),f=Number(freq.text);
        if(!amp.text.replace(/\s/g,'')||!freq.text.replace(/\s/g,'')||!isFinite(a)||!isFinite(f)||a<0||f<=0){alert('Enter a non-negative amplitude and positive frequency.');return;}
        var p=presets[menu.selection.index];
        if(p.match==='ADBE Scale'&&a>100){alert('Use a scale amplitude from 0 to 100%.');return;}
        var expression='// OpenMotion Toolkit\nvar A='+a+'; var F='+f+';\n'+p.code;
        var layers=comp.selectedLayers, done=0, skipped=0, failed=0;
        app.beginUndoGroup('OpenMotion: '+p.name);
        try{
            for(var j=0;j<layers.length;j++){
                var layer=layers[j], tr=layer.property('ADBE Transform Group'), prop=tr?tr.property(p.match):null;
                if(layer.locked||!prop||!prop.canSetExpression||(p.match==='ADBE Position'&&prop.dimensionsSeparated)||(!replace.value&&prop.expression!=='')){skipped++;continue;}
                var old=prop.expression, enabled=prop.expressionEnabled;
                try{prop.expression=expression; if(prop.expressionError)throw new Error(prop.expressionError);done++;}
                catch(err){try{prop.expression=old;if(old!=='')prop.expressionEnabled=enabled;}catch(restoreErr){} failed++;}
            }
        }finally{app.endUndoGroup();}
        status.text='Applied: '+done+' | Skipped: '+skipped+' | Failed: '+failed;
    };
    w.onResizing=w.onResize=function(){this.layout.resize();};
    if(w instanceof Window){w.center();w.show();}else{w.layout.layout(true);}
})(this);
