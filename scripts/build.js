// Apply to every production build, including local builds on Windows.
process.env.GENERATE_SOURCEMAP = 'false';
require('react-scripts/scripts/build');
