import * as THREE from 'three';

const skinMaterial = color => new THREE.MeshStandardMaterial({color, roughness: .68});

function ellipsoid(parent, material, position, scale, segments = 24) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, 16), material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function curve(parent, points, radius, material, closed = false) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(path, 32, radius, 6, closed), material);
  parent.add(mesh);
  return mesh;
}

function faceSurface(material, broad) {
  const outline = [
    [-.117,.025,.027,.027], [-.108,.048,.052,.039],
    [-.087,.068,.068,.055], [-.057,.079,.076,.071],
    [-.021,.086,.078,.080], [.014,.087,.073,.084],
    [.051,.085,.075,.084], [.088,.077,.067,.077],
    [.118,.060,.046,.061], [.138,.027,.019,.029], [.143,.001,.001,.001]
  ];
  const positions = [], indices = [], segments = 64;
  const profile = [];
  for (let row = 0; row <= 64; row++) {
    const position = row / 64 * (outline.length-1);
    const interval = Math.min(outline.length-2,Math.floor(position));
    const t = position-interval;
    const point = [outline[interval][0]*(1-t)+outline[interval+1][0]*t];
    for (let channel=1; channel<4; channel++) {
      const a=outline[Math.max(0,interval-1)][channel];
      const b=outline[interval][channel], c=outline[interval+1][channel];
      const d=outline[Math.min(outline.length-1,interval+2)][channel];
      point.push(Math.max(.001,.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)));
    }
    profile.push(point);
  }
  for (let ring = 0; ring < profile.length; ring++) {
    const [y, width, front, back] = profile[ring];
    for (let i = 0; i <= segments; i++) {
      const angle = i / segments * Math.PI * 2;
      const x = Math.sin(angle) * width * broad;
      const facing = Math.cos(angle);
      let z = facing > 0 ? Math.pow(facing,.55) * front : facing * back;
      if (facing > 0) {
        const cheek = Math.exp(-(((Math.abs(x)-.051)/.024)**2+((y+.027)/.035)**2));
        const socket = Math.exp(-(((Math.abs(x)-.034)/.018)**2+((y-.015)/.015)**2));
        z += .004 * cheek - .007 * socket;
      }
      positions.push(x, y, z);
      if (ring && i) {
        const a = ring * (segments+1) + i;
        indices.push(a,a-1,a-segments-2,a,a-segments-2,a-segments-1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry,material);
}

function eyes(head, skin, dark) {
  const white = skinMaterial('#ddd4c6');
  const iris = skinMaterial('#37271c');
  const pupil = skinMaterial('#0c0908');
  const lip = skinMaterial('#986d56');
  for (const side of [-1,1]) {
    const x = side * .034;
    ellipsoid(head,white,[x,.015,.076],[.014,.0055,.0065]);
    ellipsoid(head,iris,[x,.015,.082],[.0046,.0046,.001]);
    ellipsoid(head,pupil,[x,.015,.083],[.002,.0024,.0005]);
    ellipsoid(head,white,[x-.001,.017,.0835],[.0007,.0007,.0002],12);
    curve(head,[[x-.014,.015,.078],[x-.007,.020,.080],[x+.006,.020,.080],[x+.014,.015,.077]],.0016,skin);
    curve(head,[[x-.014,.015,.077],[x-.005,.009,.078],[x+.007,.010,.078],[x+.014,.015,.077]],.0012,lip);
    curve(head,[[x-.014,.032,.074],[x-.004,.037,.077],[x+.008,.035,.076],[x+.016,.030,.073]],.0028,dark);
  }
}

function ears(head, skin) {
  const inner = skinMaterial('#976a51');
  for (const side of [-1,1]) {
    ellipsoid(head,skin,[side*.089,-.012,-.003],[.014,.029,.014]);
    ellipsoid(head,inner,[side*.094,-.011,.009],[.007,.017,.003]);
    curve(head,[[side*.092,.011,.010],[side*.101,.005,.010],[side*.101,-.018,.010],[side*.093,-.030,.008]],.0023,skin);
    ellipsoid(head,skin,[side*.090,-.029,.012],[.006,.008,.005]);
  }
}

function noseAndMouth(head, skin) {
  const shadow = skinMaterial('#624332');
  const upperLip = skinMaterial('#92654f');
  const lowerLip = skinMaterial('#ad7c63');
  ellipsoid(head,skin,[0,.002,.080],[.009,.027,.013]);
  ellipsoid(head,skin,[0,-.024,.096],[.013,.010,.013]);
  for (const side of [-1,1]) {
    ellipsoid(head,skin,[side*.012,-.029,.086],[.008,.007,.009]);
    ellipsoid(head,shadow,[side*.010,-.034,.092],[.0037,.0016,.002]);
  }
  curve(head,[[-.021,-.058,.078],[-.010,-.055,.082],[0,-.057,.084],[.010,-.055,.082],[.021,-.058,.078]],.0018,upperLip);
  curve(head,[[-.020,-.059,.078],[0,-.064,.084],[.020,-.059,.078]],.0024,lowerLip);
  curve(head,[[-.020,-.0585,.080],[0,-.059,.084],[.020,-.0585,.080]],.0007,shadow);
}

function glasses(head) {
  const frame = skinMaterial('#252224');
  const lens = new THREE.MeshPhysicalMaterial({color:'#c8d5db',roughness:.06,transparent:true,opacity:.10,depthWrite:false});
  for (const side of [-1,1]) {
    const x = side*.036;
    const points = [[x-.028,.031,.091],[x-.029,.013,.094],[x-.021,-.004,.094],[x+.020,-.004,.094],[x+.029,.012,.094],[x+.028,.032,.091]];
    curve(head,points,.0019,frame,true);
    ellipsoid(head,lens,[x,.014,.092],[.026,.017,.001]);
    curve(head,[[side*.065,.028,.090],[side*.087,.025,.039],[side*.088,.005,-.014]],.0015,frame);
  }
  curve(head,[[-.008,.026,.091],[0,.029,.095],[.008,.026,.091]],.0018,frame);
}

function beard(head, dark) {
  for (const side of [-1,1]) {
    const moustache = ellipsoid(head,dark,[side*.012,-.046,.084],[.014,.0045,.003]);
    moustache.rotation.z = -side*.16;
  }
  // Short individual hairs give the goatee depth under changing light.
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),dark,360);
  const dummy = new THREE.Object3D();
  let count = 0;
  for (let row = 0; row < 18; row++) for (let column = 0; column < 20; column++) {
    const y = -.050-row*.003;
    const x = (column-9.5)*.003;
    if (Math.abs(x)<.021 && y>-.075) continue;
    if (Math.abs(x)>.029-(Math.max(0,-y-.083)*.45)) continue;
    const z = y<-.087 ? .067 : .077;
    dummy.position.set(x,y,z+.0015*Math.sin(row*5+column));
    dummy.scale.set(.0012,.0028,.0013);
    dummy.rotation.z = x*8;
    dummy.updateMatrix();mesh.setMatrixAt(count++,dummy.matrix);
  }
  mesh.count = count;head.add(mesh);
}

export function teacherHead(person) {
  const head = new THREE.Group();
  const skin = skinMaterial('#b78360');
  const dark = skinMaterial('#241b17');
  head.name = 'teacher-modeled-head';
  ellipsoid(head,skin,[0,-.144,-.012],[.035,.046,.035]);
  head.add(faceSurface(skin,1.04));
  ears(head,skin);
  eyes(head,skin,dark);
  noseAndMouth(head,skin);
  beard(head,dark);
  glasses(head);
  head.position.set(person.head.x,person.head.top-.143,person.head.z);

  // Each character owns a cloned body geometry. Remove its original head triangles.
  for (const set of person.sq.set) {
    const geometry = set.m.geometry;
    const joints = geometry.attributes.bi, weights = geometry.attributes.bw;
    const index = geometry.index, remaining = [];
    const headWeight = vertex => {
      let weight = 0;
      for (let channel=0;channel<4;channel++) {
        if (joints.getComponent(vertex,channel)===person.a.kit.b.Head) weight+=weights.getComponent(vertex,channel);
      }
      return weight;
    };
    for (let i=0;i<index.count;i+=3) {
      const triangle=[index.getX(i),index.getX(i+1),index.getX(i+2)];
      if (triangle.every(vertex=>headWeight(vertex)<.45)) remaining.push(...triangle);
    }
    geometry.setIndex(remaining);
  }
  person.on('Head',head);
  return head;
}
