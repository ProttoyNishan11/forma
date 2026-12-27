(function (root) {
  'use strict';
  var rows = [
    ['ab-wheel-rollout','Ab Wheel Rollout','core',['rectus_abdominis','transverse_abdominis'],'ab_wheel','intermediate','strength'],
    ['balance-dome-crunch','Balance Dome Crunch','core',['rectus_abdominis'],'bosu_ball','intermediate','strength'],
    ['banded-lateral-walk','Banded Lateral Walk','upper_legs',['gluteus_medius'],'loop_band','beginner','strength'],
    ['barbell-reverse-lunge','Barbell Reverse Lunge','upper_legs',['gluteus_maximus','quadriceps'],'barbell','intermediate','strength'],
    ['bench-leg-pull-in','Bench Leg Pull-In','core',['rectus_abdominis'],'','beginner','strength'],
    ['bent-over-db-row','Bent-Over Dumbbell Row','back',['latissimus_dorsi','rhomboids'],'dumbbell','intermediate','strength'],
    ['bicep-curl','Dumbbell Biceps Curl','upper_arms',['biceps_brachii'],'dumbbell','beginner','strength'],
    ['cat-cow','Cat-Cow','back',['erector_spinae','rectus_abdominis'],'','beginner','stretching'],
    ['concentration-curl','Concentration Curl','upper_arms',['biceps_brachii'],'dumbbell','beginner','strength'],
    ['cross-body-hammer-curl','Cross Body Hammer Curl','upper_arms',['brachialis','brachioradialis'],'dumbbell','intermediate','strength'],
    ['decline-db-fly','Decline Dumbbell Fly','chest',['pectoralis_major'],'dumbbell','intermediate','strength'],
    ['ez-bar-spider-curl','EZ Bar Spider Curl','upper_arms',['biceps_brachii'],'ez_bar','intermediate','strength'],
    ['ez-bar-upright-row','EZ-Bar Upright Row','shoulders',['lateral_deltoid','trapezius'],'ez_bar','intermediate','strength'],
    ['front-squat','Front Squat','upper_legs',['gluteus_maximus','quadriceps'],'barbell','intermediate','strength'],
    ['glute-bridge','Glute Bridge','upper_legs',['gluteus_maximus'],'','beginner','strength'],
    ['incline-db-curl','Incline Dumbbell Curl','upper_arms',['biceps_brachii'],'dumbbell','intermediate','strength'],
    ['incline-db-press','Incline Dumbbell Press','chest',['pectoralis_major'],'dumbbell','intermediate','strength'],
    ['kneeling-cable-row','Kneeling Cable Row','back',['latissimus_dorsi'],'cable','beginner','strength'],
    ['machine-chest-fly','Machine Chest Fly','chest',['pectoralis_major'],'chest_fly_machine','beginner','strength'],
    ['mountain-climbers','Mountain Climbers','core',['hip_flexors','rectus_abdominis'],'','beginner','cardio'],
    ['one-arm-kettlebell-row','One Arm Kettlebell Row','back',['latissimus_dorsi','rhomboids'],'kettlebell','intermediate','strength'],
    ['pull-up','Pull-Up','back',['latissimus_dorsi'],'pull_up_bar','intermediate','strength'],
    ['reverse-grip-lat-pulldown','Reverse Grip Lat Pulldown','back',['biceps_brachii','latissimus_dorsi'],'cable','intermediate','strength'],
    ['rowing-machine','Rowing Machine','full_body',['latissimus_dorsi','quadriceps'],'rower','beginner','cardio'],
    ['running','Running','full_body',['gastrocnemius','quadriceps'],'','beginner','cardio'],
    ['side-lying-lateral-raise','Side-Lying Lateral Raise','shoulders',['lateral_deltoid'],'dumbbell','beginner','strength'],
    ['single-arm-tricep-pushdown','Single Arm Tricep Pushdown','upper_arms',['triceps_brachii'],'cable','intermediate','strength'],
    ['single-leg-box-squat','Single-Leg Box Squat','upper_legs',['gluteus_maximus','quadriceps'],'plyo_box','intermediate','strength'],
    ['smith-machine-front-squat','Smith Machine Front Squat','upper_legs',['gluteus_maximus','quadriceps'],'smith_machine','beginner','strength'],
    ['thruster','Thruster','shoulders',['anterior_deltoid','quadriceps'],'barbell','intermediate','strength']
  ];
  root.FORMARepDBAnimations = {
    source: 'RepDB Preview',
    sourceUrl: 'https://repdb.co/exercise-animations/',
    license: 'CC BY-NC 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/',
    exercises: rows.map(function (row) {
      return {
        id: row[0], name: row[1], bodyPart: row[2],
        primaryMuscles: row[3].slice(), equipment: row[4],
        difficulty: row[5], category: row[6]
      };
    })
  };
})(typeof window !== 'undefined' ? window : globalThis);
