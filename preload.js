const { contextBridge } = require('electron');

const apiArgument = process.argv.find(argument => argument.startsWith('--billing-api-url='));

contextBridge.exposeInMainWorld('electron', {
  isElectron: true,
  apiUrl: apiArgument?.slice('--billing-api-url='.length),
});
