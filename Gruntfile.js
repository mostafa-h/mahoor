'use strict';


module.exports = function (grunt) {

  // Automatically load required Grunt tasks
  require('jit-grunt')(grunt, {
    replace: 'grunt-text-replace',
    sass: 'grunt-contrib-sass'
  });

  // Define the configuration for all the tasks
  grunt.initConfig({

    replace: {

      pasargad_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'pasargad'
          }
        ]
      },

      pasargad_contracts: {
        src: [
          'src/app/components/ContractSignedStep/BrokerContracts/pasargad/{,*/}*.js'
        ],
        dest: 'src/app/components/ContractSignedStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'pasargad'
          }
        ]
      },

      pasargad_brokerDocs: {
        src: [
          'src/app/components/DocumentsStep/BrokerDocs/pasargad/{,*/}*.js'
        ],
        dest: 'src/app/components/DocumentsStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'pasargad'
          }
        ]
      },

      pasargad_brokerText: {
        src: [
          'src/app/components/TheEnd/BrokerText/pasargad/{,*/}*.js'
        ],
        dest: 'src/app/components/TheEnd/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'pasargad'
          }
        ]
      },

      pasargad_index: {
        src: [
          'public/index.html.org'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری بانک پاسارگاد'
          },
          {
            from: '@META_KEYWORDS',
            to: 'کارگزاری, کارگزاری بانک پاسارگاد, بورس, بانک پاسارگاد'
          }
        ]
      },

      aftab_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'aftab'
          }
        ]
      },

      aftab_index: {
        src: [
          'public/index.html.org'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری آفتاب درخشان خاورمیانه'
          },
          {
            from: '@META_KEYWORDS',
            to: 'سهام عدالت, فروش, سپرده گذاری مرکزی, خصوصی سازی, کارگزاری, کارگزاری آفتاب درخشان خاورمیانه, بورس, آفتاب, درخشان, خاورمیانه'
          }
        ]
      },

      sepehr_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'sepehr'
          }
        ]
      },

      sepehr_contracts: {
        src: [
          'src/app/components/ContractSignedStep/BrokerContracts/sepehr/{,*/}*.js'
        ],
        dest: 'src/app/components/ContractSignedStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'sepehr'
          }
        ]
      },

      sepehr_brokerDocs: {
        src: [
          'src/app/components/DocumentsStep/BrokerDocs/sepehr/{,*/}*.js'
        ],
        dest: 'src/app/components/DocumentsStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'sepehr'
          }
        ]
      },

      sepehr_brokerText: {
        src: [
          'src/app/components/TheEnd/BrokerText/sepehr/{,*/}*.js'
        ],
        dest: 'src/app/components/TheEnd/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'sepehr'
          }
        ]
      },

      sepehr_index: {
        src: [
          'public/index.html.org'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری گنجینه سپهر'
          },
          {
            from: '@META_KEYWORDS',
            to: 'سهام عدالت, فروش, سپرده گذاری مرکزی, خصوصی سازی, کارگزاری, کارگزاری گنجینه سپهر, بورس, گنجینه, سپهر'
          }
        ]
      },

      alvand_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'alvand'
          }
        ]
      },

      alvand_index: {
        src: [
          'public/index.html.org'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری الوند'
          },
          {
            from: '@META_KEYWORDS',
            to: 'کارگزاری, کارگزاری الوند, بورس, الوند'
          }
        ]
      },

      dana_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'dana'
          }
        ]
      },

      dana_contracts: {
        src: [
          'src/app/components/ContractSignedStep/BrokerContracts/dana/{,*/}*.js'
        ],
        dest: 'src/app/components/ContractSignedStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'dana'
          }
        ]
      },

      dana_brokerDocs: {
        src: [
          'src/app/components/DocumentsStep/BrokerDocs/dana/{,*/}*.js'
        ],
        dest: 'src/app/components/DocumentsStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'dana'
          }
        ]
      },

      dana_brokerText: {
        src: [
          'src/app/components/TheEnd/BrokerText/dana/{,*/}*.js'
        ],
        dest: 'src/app/components/TheEnd/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'dana'
          }
        ]
      },

      dana_index: {
        src: [
          'public/index.html.org'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری دانا'
          },
          {
            from: '@META_KEYWORDS',
            to: 'کارگزاری, کارگزاری دانا, بورس'
          }
        ]
      },


      hafez_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'hafez'
          }
        ]
      },

      hafez_contracts: {
        src: [
          'src/app/components/ContractSignedStep/BrokerContracts/hafez/{,*/}*.js'
        ],
        dest: 'src/app/components/ContractSignedStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'hafez'
          }
        ]
      },

      hafez_brokerDocs: {
        src: [
          'src/app/components/DocumentsStep/BrokerDocs/hafez/{,*/}*.js'
        ],
        dest: 'src/app/components/DocumentsStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'hafez'
          }
        ]
      },

      hafez_brokerText: {
        src: [
          'src/app/components/TheEnd/BrokerText/hafez/{,*/}*.js'
        ],
        dest: 'src/app/components/TheEnd/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'hafez'
          }
        ]
      },

      hafez_index: {
        src: [
          'src/hafez.html'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری حافظ'
          },
          {
            from: '@META_KEYWORDS',
            to: 'کارگزاری, کارگزاری حافظ, بورس'
          }
        ]
      },


      day_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'day'
          }
        ]
      },

      day_contracts: {
        src: [
          'src/app/components/ContractSignedStep/BrokerContracts/day/{,*/}*.js'
        ],
        dest: 'src/app/components/ContractSignedStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'day'
          }
        ]
      },

      day_brokerDocs: {
        src: [
          'src/app/components/DocumentsStep/BrokerDocs/day/{,*/}*.js'
        ],
        dest: 'src/app/components/DocumentsStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'day'
          }
        ]
      },

      day_brokerText: {
        src: [
          'src/app/components/TheEnd/BrokerText/day/{,*/}*.js'
        ],
        dest: 'src/app/components/TheEnd/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'day'
          }
        ]
      },

      day_index: {
        src: [
          'src/day.html'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری بانک دی'
          },
          {
            from: '@META_KEYWORDS',
            to: 'کارگزاری, کارگزاری بانک دی, بورس'
          }
        ]
      },



      bahman_app: {
        src: [
          'src/_fa/_assets/sass/varsp.scss'
        ],
        dest: 'src/_fa/_assets/sass/_vars.scss',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'bahman'
          }
        ]
      },

      bahman_contracts: {
        src: [
          'src/app/components/ContractSignedStep/BrokerContracts/bahman/{,*/}*.js'
        ],
        dest: 'src/app/components/ContractSignedStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'bahman'
          }
        ]
      },

      bahman_brokerDocs: {
        src: [
          'src/app/components/DocumentsStep/BrokerDocs/bahman/{,*/}*.js'
        ],
        dest: 'src/app/components/DocumentsStep/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'bahman'
          }
        ]
      },

      bahman_brokerText: {
        src: [
          'src/app/components/TheEnd/BrokerText/bahman/{,*/}*.js'
        ],
        dest: 'src/app/components/TheEnd/',
        replacements: [
          {
            from: '@BROKER_NAME',
            to: 'bahman'
          }
        ]
      },

      bahman_index: {
        src: [
          'public/index.html.org'
        ],
        dest: 'public/index.html',
        replacements: [
          {
            from: '@BROKER_PERSIAN_TITLE',
            to: 'سامانه پذیرش کارگزاری بهمن'
          },
          {
            from: '@META_KEYWORDS',
            to: 'کارگزاری, کارگزاری بهمن, بورس'
          }
        ]
      },

    },

    sass: {
      dist: {
        options: {
          style: 'expanded'
        },
        files: {
          // 'destination': 'source'
          './public/login/css/style.css': './public/login/sass/style.scss'
        }
      }
    },

    copy: {
      favicon: {
        files: [
          {
            expand: false,
            src: 'src/favicon.ico',
            dest: 'public/favicon.ico'
          }
        ]
      },
      pasargad_favicon: {
        files: [
          {
            expand: false,
            src: 'src/pasargad.ico',
            dest: 'public/favicon.ico'
          }
        ]
      },
      hafez_favicon: {
        files: [
          {
            expand: false,
            src: 'src/hafez.ico',
            dest: 'public/favicon.ico'
          }
        ]
      },
      day_favicon: {
        files: [
          {
            expand: false,
            src: 'src/day.ico',
            dest: 'public/favicon.ico'
          }
        ]
      },
    },

    clean: {
      dist: {
        files: [{
          dot: true,
          src: [
            '.tmp',
            '.sass-cache',
            '<%= config.dist %>/{,*/}*',
            '!<%= config.dist %>/.git{,*/}*'
          ]
        }]
      },
      server: '.tmp'
    },


  });

  grunt.registerTask('pasargad', [
    'replace:pasargad_app',
    'replace:pasargad_contracts',
    'replace:pasargad_brokerDocs',
    'replace:pasargad_brokerText',
    'replace:pasargad_index',
    'copy:pasargad_favicon'
  ]);

  grunt.registerTask('aftab', [
    'replace:aftab_app',
    'replace:aftab_index',
    'copy:favicon'
  ]);

  grunt.registerTask('sepehr', [
    'replace:sepehr_app',
    'replace:sepehr_contracts',
    'replace:sepehr_brokerDocs',
    'replace:sepehr_brokerText',
    'replace:sepehr_index',
    'copy:favicon'
  ]);

  grunt.registerTask('melli', [
    'replace:melli_app',
    'replace:melli_index',
    'copy:favicon'
  ]);

  grunt.registerTask('alvand', [
    'replace:alvand_app',
    'replace:alvand_index',
    'copy:favicon'
  ]);

  grunt.registerTask('dana', [
    'replace:dana_app',
    'replace:dana_contracts',
    'replace:dana_brokerDocs',
    'replace:dana_brokerText',
    'replace:dana_index',
    'copy:favicon'
  ]);

  grunt.registerTask('hafez', [
    'replace:hafez_app',
    'replace:hafez_contracts',
    'replace:hafez_brokerDocs',
    'replace:hafez_brokerText',
    'replace:hafez_index',
    'copy:hafez_favicon'
  ]);

  grunt.registerTask('day', [
    'replace:day_app',
    'replace:day_contracts',
    'replace:day_brokerDocs',
    'replace:day_brokerText',
    'replace:day_index',
    'copy:day_favicon'
  ]);

  grunt.registerTask('bahman', [
    'replace:bahman_app',
    'replace:bahman_contracts',
    'replace:bahman_brokerDocs',
    'replace:bahman_brokerText',
    'replace:bahman_index',
    'copy:favicon'
  ]);

};
