//
//  SearchBarPlugin.m
//  App
//

#import <Capacitor/Capacitor.h>

CAP_PLUGIN(SearchBarPlugin, "SearchBar",
           CAP_PLUGIN_METHOD(configure, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(show, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(hide, CAPPluginReturnPromise);)
