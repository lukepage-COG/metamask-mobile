/* eslint-disable import/no-commonjs */
const Through = require('through2');
const ObjectMultiplex = require('@metamask/object-multiplex');
const pump = require('pump');

/**
 * Returns a stream transform that parses JSON strings passing through
 */
function jsonParseStream(): ReturnType<typeof Through.obj> {
  return Through.obj(function (this: NodeJS.ReadWriteStream, serialized: string, _: unknown, cb: () => void) {
    this.push(JSON.parse(serialized));
    cb();
  });
}

/**
 * Returns a stream transform that calls JSON.stringify on objects passing through
 */
function jsonStringifyStream(): ReturnType<typeof Through.obj> {
  return Through.obj(function (this: NodeJS.ReadWriteStream, obj: unknown, _: unknown, cb: () => void) {
    this.push(JSON.stringify(obj));
    cb();
  });
}

/**
 * Sets up stream multiplexing for the given stream
 */
// TODO: type connectionStream properly once stream types are available
function setupMultiplex(connectionStream: unknown) {
  const mux = new ObjectMultiplex();
  pump(connectionStream, mux, connectionStream, (err: Error | undefined) => {
    if (err) {
      console.warn(err);
    }
  });
  return mux;
}

export { jsonParseStream, jsonStringifyStream, setupMultiplex };
