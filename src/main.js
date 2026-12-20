// import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import PrimeVue from 'primevue/config';
import App from './App.vue'
import router from './router'
import store from './store'
import Dialog from 'primevue/dialog'
import './assets/styles.css';
import { AutoComplete, InputText, Select } from 'primevue';
import ToastService from 'primevue/toastservice';

const app = createApp(App)

app.use(createPinia());
app.use(createVuetify());
app.use(router);
app.use(store)
app.use(PrimeVue);
app.component('Dialog', Dialog);
app.component('AutoComplete', AutoComplete);
app.component('Input', InputText);
app.component('Select', Select);
app.use(ToastService);
app.mount('#app');