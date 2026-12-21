using var factory = new ApiTestFactory();
factory.UseKestrel(options => options.ListenLocalhost(43818));
using var client = factory.CreateClient();
await Task.Delay(Timeout.InfiniteTimeSpan);
